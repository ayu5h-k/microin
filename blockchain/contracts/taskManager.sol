// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISkillNFT {
    function safeMint(address to, string memory uri) external returns (uint256);
}

contract TaskManager {
    enum Status { Open, InProgress, Completed, Cancelled }

    struct Task {
        uint256 id;
        address creator;
        address assignee;
        uint256 reward;
        Status status;
        string metadataURI;
    }

    uint256 public nextTaskId;
    mapping(uint256 => Task) public tasks;
    address public skillNftAddress;

    event TaskCreated(uint256 indexed id, address indexed creator);
    event TaskAssigned(uint256 indexed id, address indexed assignee);
    event TaskApproved(uint256 indexed id, address indexed assignee, uint256 tokenId);

    constructor(address _skillNftAddress) {
        skillNftAddress = _skillNftAddress;
    }

    function createTask(uint256 reward, string memory metadataURI) external returns (uint256) {
        uint256 id = nextTaskId++;
        tasks[id] = Task({
            id: id,
            creator: msg.sender,
            assignee: address(0),
            reward: reward,
            status: Status.Open,
            metadataURI: metadataURI
        });
        emit TaskCreated(id, msg.sender);
        return id;
    }

    function assignTask(uint256 id, address assignee) external {
        Task storage t = tasks[id];
        require(msg.sender == t.creator, "Only creator can assign");
        require(t.status == Status.Open, "Not open");
        t.assignee = assignee;
        t.status = Status.InProgress;
        emit TaskAssigned(id, assignee);
    }

    function approveTask(uint256 id, string memory skillUri) external returns (uint256) {
        Task storage t = tasks[id];
        require(msg.sender == t.creator, "Only creator can approve");
        require(t.status == Status.InProgress, "Not in progress");
        t.status = Status.Completed;

        ISkillNFT nft = ISkillNFT(skillNftAddress);
        uint256 tokenId = nft.safeMint(t.assignee, skillUri);

        emit TaskApproved(id, t.assignee, tokenId);
        return tokenId;
    }
}