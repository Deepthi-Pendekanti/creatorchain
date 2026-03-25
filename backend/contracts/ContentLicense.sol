// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ContentLicense
 * @dev Smart contract for managing content licensing and payments
 * Handles creator payments, platform fees, and license tracking
 */
contract ContentLicense {
    
    // ============ STATE VARIABLES ============
    address public platformOwner;
    uint256 public platformFeePercent = 5; // 5% platform fee
    
    // Content tracking
    struct Content {
        uint256 id;
        address creator;
        string title;
        uint256 basePrice; // in wei
        bool active;
    }
    
    // License tracking
    struct License {
        uint256 id;
        uint256 contentId;
        address buyer;
        string licenseType; // 'personal', 'commercial', 'exclusive', 'subscription'
        uint256 priceWei;
        uint256 transactionHash;
        uint256 timestamp;
    }
    
    mapping(uint256 => Content) public contents;
    mapping(address => uint256[]) public creatorContents;
    mapping(uint256 => License[]) public contentLicenses;
    mapping(address => uint256) public creatorEarnings;
    mapping(address => uint256) public platformEarnings;
    
    uint256 public contentCounter = 0;
    uint256 public licenseCounter = 0;
    
    // ============ EVENTS ============
    event ContentListed(uint256 indexed contentId, address indexed creator, string title, uint256 price);
    event LicensePurchased(
        uint256 indexed licenseId,
        uint256 indexed contentId,
        address indexed buyer,
        string licenseType,
        uint256 amount,
        uint256 creatorEarnings,
        uint256 platformFees
    );
    event PaymentProcessed(address indexed recipient, uint256 amount, string paymentType);
    
    // ============ MODIFIERS ============
    modifier onlyPlatformOwner() {
        require(msg.sender == platformOwner, "Only platform owner");
        _;
    }
    
    modifier validContent(uint256 contentId) {
        require(contents[contentId].active, "Content not found or inactive");
        _;
    }
    
    // ============ CONSTRUCTOR ============
    constructor() {
        platformOwner = msg.sender;
    }
    
    // ============ CONTENT MANAGEMENT ============
    
    /**
     * List content for licensing
     */
    function listContent(
        string memory _title,
        uint256 _basePriceWei,
        address _creator
    ) external onlyPlatformOwner returns (uint256) {
        require(_creator != address(0), "Invalid creator address");
        require(_basePriceWei > 0, "Price must be greater than 0");
        
        uint256 contentId = contentCounter++;
        
        contents[contentId] = Content({
            id: contentId,
            creator: _creator,
            title: _title,
            basePrice: _basePriceWei,
            active: true
        });
        
        creatorContents[_creator].push(contentId);
        
        emit ContentListed(contentId, _creator, _title, _basePriceWei);
        return contentId;
    }
    
    // ============ LICENSE PURCHASING ============
    
    /**
     * Purchase a license for content
     * Handles payment splitting:
     * - 95% to creator
     * - 5% to platform
     */
    function purchaseLicense(
        uint256 _contentId,
        string memory _licenseType,
        uint256 _pricePaid
    ) external payable validContent(_contentId) returns (uint256) {
        require(msg.value == _pricePaid, "Incorrect payment amount");
        require(_pricePaid > 0, "License price must be greater than 0");
        require(bytes(_licenseType).length > 0, "License type required");
        
        Content memory content = contents[_contentId];
        
        // Calculate fees
        uint256 platformFee = (msg.value * platformFeePercent) / 100;
        uint256 creatorPayment = msg.value - platformFee;
        
        // Create license record
        uint256 licenseId = licenseCounter++;
        License memory newLicense = License({
            id: licenseId,
            contentId: _contentId,
            buyer: msg.sender,
            licenseType: _licenseType,
            priceWei: msg.value,
            transactionHash: uint256(blockhash(block.number - 1)),
            timestamp: block.timestamp
        });
        
        contentLicenses[_contentId].push(newLicense);
        
        // Update earnings
        creatorEarnings[content.creator] += creatorPayment;
        platformEarnings[platformOwner] += platformFee;
        
        // Emit event
        emit LicensePurchased(
            licenseId,
            _contentId,
            msg.sender,
            _licenseType,
            msg.value,
            creatorPayment,
            platformFee
        );
        
        return licenseId;
    }
    
    // ============ PAYOUT FUNCTIONALITY ============
    
    /**
     * Creator withdraws their earnings
     */
    function creatorWithdraw() external {
        uint256 earnings = creatorEarnings[msg.sender];
        require(earnings > 0, "No earnings to withdraw");
        
        creatorEarnings[msg.sender] = 0;
        
        (bool success, ) = msg.sender.call{value: earnings}("");
        require(success, "Transfer failed");
        
        emit PaymentProcessed(msg.sender, earnings, "creator_withdrawal");
    }
    
    /**
     * Platform owner withdraws fees
     */
    function platformWithdraw() external onlyPlatformOwner {
        uint256 earnings = platformEarnings[platformOwner];
        require(earnings > 0, "No earnings to withdraw");
        
        platformEarnings[platformOwner] = 0;
        
        (bool success, ) = platformOwner.call{value: earnings}("");
        require(success, "Transfer failed");
        
        emit PaymentProcessed(platformOwner, earnings, "platform_withdrawal");
    }
    
    // ============ GETTERS ============
    
    /**
     * Get content details
     */
    function getContent(uint256 _contentId) external view validContent(_contentId) returns (Content memory) {
        return contents[_contentId];
    }
    
    /**
     * Get all licenses for a content
     */
    function getContentLicenses(uint256 _contentId) external view returns (License[] memory) {
        return contentLicenses[_contentId];
    }
    
    /**
     * Get creator's total earnings
     */
    function getCreatorEarnings(address _creator) external view returns (uint256) {
        return creatorEarnings[_creator];
    }
    
    /**
     * Get list of content created by creator
     */
    function getCreatorContents(address _creator) external view returns (uint256[] memory) {
        return creatorContents[_creator];
    }
    
    /**
     * Get platform earnings
     */
    function getPlatformEarnings() external view onlyPlatformOwner returns (uint256) {
        return platformEarnings[platformOwner];
    }
    
    /**
     * Get total license count for content
     */
    function getContentLicenseCount(uint256 _contentId) external view returns (uint256) {
        return contentLicenses[_contentId].length;
    }
    
    /**
     * Update platform fee percentage
     */
    function setPlatformFeePercent(uint256 _newPercent) external onlyPlatformOwner {
        require(_newPercent <= 50, "Fee cannot exceed 50%");
        platformFeePercent = _newPercent;
    }
    
    // ============ FALLBACK ============
    receive() external payable {
        // Accept ETH
    }
}
