// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CreatorChain {

    struct Content {
        address creator;
        string sha256Hash;
        string ipfsHash;
        string fingerprint;
        uint royalty;
    }

    uint public contentCount = 0;
    mapping(uint => Content) public contents;

    address public platform;

    constructor() {
        platform = msg.sender;
    }

    function uploadContent(
        string memory _sha256,
        string memory _ipfs,
        string memory _fingerprint,
        uint _royalty
    ) public {
        contents[contentCount] = Content(
            msg.sender,
            _sha256,
            _ipfs,
            _fingerprint,
            _royalty
        );
        contentCount++;
    }

    function purchaseContent(uint id) public payable {
        Content memory c = contents[id];

        require(msg.value > 0, "Send ETH");

        uint platformFee = (msg.value * 2) / 100;
        uint creatorShare = msg.value - platformFee;

        payable(c.creator).transfer(creatorShare);
        payable(platform).transfer(platformFee);
    }

    function getContent(uint id) public view returns (
        address,
        string memory,
        string memory,
        string memory,
        uint
    ) {
        Content memory c = contents[id];
        return (
            c.creator,
            c.sha256Hash,
            c.ipfsHash,
            c.fingerprint,
            c.royalty
        );
    }
}