// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

interface IERC721 {
    function ownerOf(uint256 tokenId) external view returns (address);
    function transferFrom(
        address from,
        address to,
        uint256 tokenId
    ) external;
}

interface IRoyaltyInfo {
    function getRoyaltyInfo(uint256 tokenId)
        external
        view
        returns (address creator, uint256 percentage);
}

contract PaymentHandler is ReentrancyGuard, Ownable {
    address public nftContractAddress;
    address public feeRecipient;
    uint256 public platformFeeBasisPoints = 250; // 2.5%

    // Tracking earnings
    mapping(address => uint256) public creatorEarnings;
    mapping(address => uint256) public creatorRoyalties;

    // Marketplace listings
    struct Listing {
        address seller;
        uint256 price;
        bool active;
    }

    mapping(uint256 => Listing) public listings;

    // Events
    event ListingCreated(
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price
    );

    event ListingCancelled(uint256 indexed tokenId, address indexed seller);

    event NFTPurchased(
        uint256 indexed tokenId,
        address indexed buyer,
        address indexed seller,
        uint256 price
    );

    event RoyaltyPaid(
        uint256 indexed tokenId,
        address indexed creator,
        uint256 amount
    );

    event EarningsWithdrawn(address indexed creator, uint256 amount);

    constructor(address _nftContract, address _feeRecipient) {
        nftContractAddress = _nftContract;
        feeRecipient = _feeRecipient;
    }

    /**
     * @dev List NFT for sale
     */
    function listNFT(uint256 tokenId, uint256 price) public nonReentrant {
        IERC721 nft = IERC721(nftContractAddress);
        require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
        require(price > 0, "Invalid price");

        listings[tokenId] = Listing(msg.sender, price, true);
        emit ListingCreated(tokenId, msg.sender, price);
    }

    /**
     * @dev Cancel listing
     */
    function cancelListing(uint256 tokenId) public {
        require(listings[tokenId].seller == msg.sender, "Not seller");
        listings[tokenId].active = false;
        emit ListingCancelled(tokenId, msg.sender);
    }

    /**
     * @dev Buy NFT with ETH
     */
    function buyNFT(uint256 tokenId) public payable nonReentrant {
        Listing memory listing = listings[tokenId];
        require(listing.active, "Not listed");
        require(msg.value == listing.price, "Incorrect payment");

        address seller = listing.seller;
        IERC721 nft = IERC721(nftContractAddress);
        IRoyaltyInfo royalty = IRoyaltyInfo(nftContractAddress);

        // Get royalty info
        (address creator, uint256 royaltyPercentage) = royalty
            .getRoyaltyInfo(tokenId);

        // Calculate amounts
        uint256 platformFee = (msg.value * platformFeeBasisPoints) / 10000;
        uint256 royaltyAmount = (msg.value * royaltyPercentage) / 100;
        uint256 sellerAmount = msg.value - platformFee - royaltyAmount;

        // Update earnings
        creatorEarnings[seller] += sellerAmount;
        creatorRoyalties[creator] += royaltyAmount;

        // Transfer NFT
        nft.transferFrom(seller, msg.sender, tokenId);

        // Deactivate listing
        listings[tokenId].active = false;

        // Transfer funds
        payable(feeRecipient).transfer(platformFee);

        emit NFTPurchased(tokenId, msg.sender, seller, listing.price);
        emit RoyaltyPaid(tokenId, creator, royaltyAmount);
    }

    /**
     * @dev Buy license for content
     */
    function buyLicense(address creator, uint256 amount)
        public
        payable
        nonReentrant
    {
        require(msg.value == amount, "Incorrect payment");

        uint256 platformFee = (amount * platformFeeBasisPoints) / 10000;
        uint256 creatorAmount = amount - platformFee;

        creatorEarnings[creator] += creatorAmount;

        payable(feeRecipient).transfer(platformFee);
    }

    /**
     * @dev Pay-per-use model
     */
    function payPerUse(address creator, uint256 amount)
        public
        payable
        nonReentrant
    {
        require(msg.value == amount, "Incorrect payment");

        uint256 platformFee = (amount * platformFeeBasisPoints) / 10000;
        uint256 creatorAmount = amount - platformFee;

        creatorEarnings[creator] += creatorAmount;

        payable(feeRecipient).transfer(platformFee);
    }

    /**
     * @dev Withdraw earnings
     */
    function withdrawEarnings() public nonReentrant {
        uint256 amount = creatorEarnings[msg.sender] +
            creatorRoyalties[msg.sender];
        require(amount > 0, "No earnings");

        creatorEarnings[msg.sender] = 0;
        creatorRoyalties[msg.sender] = 0;

        payable(msg.sender).transfer(amount);

        emit EarningsWithdrawn(msg.sender, amount);
    }

    /**
     * @dev Get creator earnings
     */
    function getEarnings(address creator)
        public
        view
        returns (uint256 sales, uint256 royalties, uint256 total)
    {
        sales = creatorEarnings[creator];
        royalties = creatorRoyalties[creator];
        total = sales + royalties;
    }

    /**
     * @dev Update platform fee
     */
    function setPlatformFee(uint256 newFee) public onlyOwner {
        require(newFee <= 1000, "Fee too high"); // Max 10%
        platformFeeBasisPoints = newFee;
    }

    /**
     * @dev Update fee recipient
     */
    function setFeeRecipient(address newRecipient) public onlyOwner {
        feeRecipient = newRecipient;
    }

    /**
     * @dev Get listing info
     */
    function getListing(uint256 tokenId)
        public
        view
        returns (address seller, uint256 price, bool active)
    {
        seller = listings[tokenId].seller;
        price = listings[tokenId].price;
        active = listings[tokenId].active;
    }
}
