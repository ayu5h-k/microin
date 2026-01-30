// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SkillNFT is ERC721, Ownable {
    uint256 private _tokenIdCounter;

    // tokenId => URI
    mapping(uint256 => string) private _tokenURIs;

    constructor() ERC721("Microin Skill Badge", "MSB") Ownable(msg.sender) {}

    function safeMint(address to, string memory uri) external onlyOwner returns (uint256) {
        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;

        _safeMint(to, tokenId);
        _tokenURIs[tokenId] = uri;

        return tokenId;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        // NEW OZ v5 check (replaces _exists(tokenId))
        require(_ownerOf(tokenId) != address(0), "ERC721: invalid token ID");
        return _tokenURIs[tokenId];
    }
}
