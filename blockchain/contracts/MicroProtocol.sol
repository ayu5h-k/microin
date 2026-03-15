// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MicroProtocol {
    struct Escrow {
        address employer;
        uint256 amount;
        bool isFunded;
        bool isReleased;
    }

    mapping(string => Escrow) public escrows;

    function fundTask(string memory _taskId) external payable {
        require(msg.value > 0, "Bounty must be > 0");
        require(!escrows[_taskId].isFunded, "Already funded");
        escrows[_taskId] = Escrow(msg.sender, msg.value, true, false);
    }

    function releasePayment(string memory _taskId, address payable _student) external {
        Escrow storage e = escrows[_taskId];
        require(msg.sender == e.employer, "Only employer can release");
        require(e.isFunded && !e.isReleased, "Invalid state");
        e.isReleased = true;
        _student.transfer(e.amount);
    }
}