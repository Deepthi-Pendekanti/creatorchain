// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract CreatorChainNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    // Royalty information
    mapping(uint256 => address) public creators;
    mapping(uint256 => uint256) public royaltyPercentages;
    mapping(uint256 => string) public ipfsHashes;

    // Events
    event NFTMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string ipfsHash,
        uint256 royaltyPercentage
    );

    event RoyaltyUpdated(uint256 indexed tokenId, uint256 newPercentage);

    constructor() ERC721("CreatorChain", "CREATOR") {}

    /**
     * @dev Mint a new NFT
     * @param to Address to mint to
     * @param uri Token URI (IPFS hash)
     * @param ipfsHash IPFS hash for verification
     * @param royaltyPercentage Royalty percentage for resales
     */
    function mint(
        address to,
        string memory uri,
        string memory ipfsHash,
        uint256 royaltyPercentage
    ) public onlyOwner returns (uint256) {
        require(royaltyPercentage <= 100, "Invalid royalty percentage");

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        creators[tokenId] = to;
        royaltyPercentages[tokenId] = royaltyPercentage;
        ipfsHashes[tokenId] = ipfsHash;

        emit NFTMinted(tokenId, to, ipfsHash, royaltyPercentage);

        return tokenId;
    }

    /**
     * @dev Update royalty percentage
     */
    function updateRoyalty(uint256 tokenId, uint256 newPercentage) public {
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        require(newPercentage <= 100, "Invalid percentage");

        royaltyPercentages[tokenId] = newPercentage;
        emit RoyaltyUpdated(tokenId, newPercentage);
    }

    /**
     * @dev Get royalty information
     */
    function getRoyaltyInfo(uint256 tokenId)
        public
        view
        returns (address creator, uint256 percentage)
    {
        return (creators[tokenId], royaltyPercentages[tokenId]);
    }

    /**
     * @dev Get total supply
     */
    function getTotalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Burn NFT
     */
    function burn(uint256 tokenId) public {
        require(
            ownerOf(tokenId) == msg.sender || owner() == msg.sender,
            "Not authorized"
        );
        _burn(tokenId);
    }
}
