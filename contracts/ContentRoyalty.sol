// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";

/**
 * @title ContentRoyalty
 * @dev Smart contract for managing content licensing, royalty distribution, and automated payments
 */
contract ContentRoyalty is ERC721, ERC2981, Ownable, ReentrancyGuard {
    
    struct Content {
        uint256 contentId;
        address creator;
        string title;
        string contentHash; // Hash of the content
        uint256 price;
        uint96 royaltyPercentage; // In basis points (100 = 1%)
        uint256 totalSales;
        uint256 totalEarnings;
        bool exists;
    }

    struct License {
        uint256 licenseId;
        uint256 contentId;
        address licensee;
        string licenseType; // "personal", "commercial", "exclusive"
        uint256 purchasePrice;
        uint256 royaltyAmount;
        uint256 platformFeeAmount;
        uint256 timestamp;
        bool active;
    }

    struct Royalty {
        address recipient;
        uint96 percentage;
    }

    mapping(uint256 => Content) public contents;
    mapping(uint256 => License) public licenses;
    mapping(uint256 => Royalty[]) public contentRoyalties;
    mapping(address => uint256) public creatorEarnings;
    mapping(address => uint256) public pendingWithdrawals;

    uint256 public contentCounter;
    uint256 public licenseCounter;
    uint96 public platformFeePercentage = 500; // 5% in basis points
    bool public paused;

    event ContentListed(
        uint256 indexed contentId,
        address indexed creator,
        string title,
        uint256 price,
        uint96 royaltyPercentage
    );

    event ContentLicensed(
        uint256 indexed licenseId,
        uint256 indexed contentId,
        address indexed licensee,
        string licenseType,
        uint256 purchasePrice,
        uint256 royaltyAmount,
        uint256 platformFeeAmount
    );

    event RoyaltyPaid(
        uint256 indexed contentId,
        address indexed recipient,
        uint256 amount
    );

    event WithdrawalProcessed(
        address indexed creator,
        uint256 amount
    );

    modifier onlyCreator(uint256 _contentId) {
        require(contents[_contentId].creator == msg.sender, "Only creator can modify");
        _;
    }

    modifier notPaused() {
        require(!paused, "Contract is paused");
        _;
    }

    /**
     * @dev List new content for licensing
     * @param _title Content title
     * @param _contentHash Hash of the content (for verification)
     * @param _price Price in wei
     * @param _royaltyPercentage Royalty percentage in basis points
     */
    function listContent(
        string memory _title,
        string memory _contentHash,
        uint256 _price,
        uint96 _royaltyPercentage
    ) external notPaused {
        require(_price > 0, "Price must be greater than 0");
        require(_royaltyPercentage <= 5000, "Royalty too high (max 50%)");

        uint256 contentId = ++contentCounter;
        
        contents[contentId] = Content({
            contentId: contentId,
            creator: msg.sender,
            title: _title,
            contentHash: _contentHash,
            price: _price,
            royaltyPercentage: _royaltyPercentage,
            totalSales: 0,
            totalEarnings: 0,
            exists: true
        });

        // Set royalty info (ERC2981 standard)
        _setTokenRoyalty(contentId, msg.sender, _royaltyPercentage);

        emit ContentListed(contentId, msg.sender, _title, _price, _royaltyPercentage);
    }

    /**
     * @dev License content with automatic royalty distribution
     * @param _contentId ID of content to license
     * @param _licenseType Type of license
     */
    function licenseContent(
        uint256 _contentId,
        string memory _licenseType
    ) external payable notPaused nonReentrant {
        require(contents[_contentId].exists, "Content does not exist");
        require(msg.value >= contents[_contentId].price, "Insufficient payment");

        Content storage content = contents[_contentId];
        uint256 licenseId = ++licenseCounter;
        uint256 purchasePrice = msg.value;

        // Calculate fees and royalties
        uint256 platformFeeAmount = (purchasePrice * platformFeePercentage) / 10000;
        uint256 royaltyAmount = (purchasePrice * content.royaltyPercentage) / 10000;
        uint256 creatorAmount = purchasePrice - platformFeeAmount - royaltyAmount;

        // Create license record
        licenses[licenseId] = License({
            licenseId: licenseId,
            contentId: _contentId,
            licensee: msg.sender,
            licenseType: _licenseType,
            purchasePrice: purchasePrice,
            royaltyAmount: royaltyAmount,
            platformFeeAmount: platformFeeAmount,
            timestamp: block.timestamp,
            active: true
        });

        // Update content stats
        content.totalSales += 1;
        content.totalEarnings += creatorAmount;

        // Process payments
        pendingWithdrawals[content.creator] += creatorAmount;
        pendingWithdrawals[owner()] += platformFeeAmount;

        // If there are multiple royalty recipients, distribute
        if (contentRoyalties[_contentId].length > 0) {
            _distributeRoyalties(_contentId, royaltyAmount);
        } else {
            // Single royalty goes to creator if no split configured
            pendingWithdrawals[content.creator] += royaltyAmount;
            content.totalEarnings += royaltyAmount;
        }

        creatorEarnings[content.creator] += creatorAmount;

        emit ContentLicensed(
            licenseId,
            _contentId,
            msg.sender,
            _licenseType,
            purchasePrice,
            royaltyAmount,
            platformFeeAmount
        );

        // Refund excess payment
        if (msg.value > purchasePrice) {
            (bool refundSuccess, ) = msg.sender.call{value: msg.value - purchasePrice}("");
            require(refundSuccess, "Refund failed");
        }
    }

    /**
     * @dev Distribute royalties to multiple recipients
     * @param _contentId ID of content
     * @param _royaltyAmount Total royalty amount to distribute
     */
    function _distributeRoyalties(uint256 _contentId, uint256 _royaltyAmount) private {
        Royalty[] storage royalties = contentRoyalties[_contentId];
        uint256 totalPercentage = 0;

        for (uint256 i = 0; i < royalties.length; i++) {
            totalPercentage += royalties[i].percentage;
        }

        require(totalPercentage <= 10000, "Invalid royalty configuration");

        for (uint256 i = 0; i < royalties.length; i++) {
            uint256 amount = (_royaltyAmount * royalties[i].percentage) / 10000;
            pendingWithdrawals[royalties[i].recipient] += amount;

            emit RoyaltyPaid(_contentId, royalties[i].recipient, amount);
        }
    }

    /**
     * @dev Add multiple royalty recipients for content
     * @param _contentId ID of content
     * @param _recipients Array of recipient addresses
     * @param _percentages Array of percentage allocations (basis points)
     */
    function addRoyaltyRecipients(
        uint256 _contentId,
        address[] calldata _recipients,
        uint96[] calldata _percentages
    ) external onlyCreator(_contentId) {
        require(_recipients.length == _percentages.length, "Array length mismatch");
        require(_recipients.length > 0, "Must have at least one recipient");

        // Clear previous royalties
        delete contentRoyalties[_contentId];

        uint256 totalPercentage = 0;
        for (uint256 i = 0; i < _recipients.length; i++) {
            require(_recipients[i] != address(0), "Invalid recipient");
            totalPercentage += _percentages[i];

            contentRoyalties[_contentId].push(Royalty({
                recipient: _recipients[i],
                percentage: _percentages[i]
            }));
        }

        require(totalPercentage <= 10000, "Total percentage exceeds 100%");
    }

    /**
     * @dev Withdraw earned funds
     */
    function withdraw() external nonReentrant {
        uint256 amount = pendingWithdrawals[msg.sender];
        require(amount > 0, "No funds to withdraw");

        pendingWithdrawals[msg.sender] = 0;

        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Withdrawal failed");

        emit WithdrawalProcessed(msg.sender, amount);
    }

    /**
     * @dev Update content price
     * @param _contentId ID of content
     * @param _newPrice New price in wei
     */
    function updateContentPrice(
        uint256 _contentId,
        uint256 _newPrice
    ) external onlyCreator(_contentId) {
        require(_newPrice > 0, "Price must be greater than 0");
        contents[_contentId].price = _newPrice;
    }

    /**
     * @dev Get content details
     * @param _contentId ID of content
     */
    function getContent(uint256 _contentId) 
        external 
        view 
        returns (Content memory) 
    {
        require(contents[_contentId].exists, "Content does not exist");
        return contents[_contentId];
    }

    /**
     * @dev Get license details
     * @param _licenseId ID of license
     */
    function getLicense(uint256 _licenseId) 
        external 
        view 
        returns (License memory) 
    {
        return licenses[_licenseId];
    }

    /**
     * @dev Get creator's pending withdrawals
     * @param _creator Creator address
     */
    function getPendingWithdrawal(address _creator) 
        external 
        view 
        returns (uint256) 
    {
        return pendingWithdrawals[_creator];
    }

    /**
     * @dev Emergency pause function
     */
    function pauseContract() external onlyOwner {
        paused = true;
    }

    /**
     * @dev Resume contract operations
     */
    function unpauseContract() external onlyOwner {
        paused = false;
    }

    /**
     * @dev Update platform fee
     * @param _newFeePercentage New fee in basis points
     */
    function setPlatformFee(uint96 _newFeePercentage) external onlyOwner {
        require(_newFeePercentage <= 1000, "Fee too high (max 10%)");
        platformFeePercentage = _newFeePercentage;
    }

    // Override required functions
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override
        returns (string memory)
    {
        require(contents[tokenId].exists, "Content does not exist");
        return contents[tokenId].contentHash;
    }
}
