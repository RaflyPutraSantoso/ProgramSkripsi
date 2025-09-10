// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract UniversityDiplomaRecords {
    struct DiplomaRecord {
        string nim;
        string studentName;
        string internalDiplomaId;
        string major;
        string department;
        string faculty;
        uint16 graduationYear;
        string cid;
        uint256 timestamp;
        address publisher;
    }

    mapping(bytes32 => DiplomaRecord) private records;
    event DiplomaPublished(bytes32 indexed key, string nim, string cid, address indexed publisher);

    function makeKey(string memory nim, string memory internalDiplomaId) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(nim, internalDiplomaId));
    }

    function publishData(
        string memory nim,
        string memory studentName,
        string memory internalDiplomaId,
        string memory major,
        string memory department,
        string memory faculty,
        uint16 graduationYear,
        string memory cid
    ) external {
        bytes32 key = makeKey(nim, internalDiplomaId);
        require(records[key].timestamp == 0, "Record exists");

        records[key] = DiplomaRecord({
            nim: nim,
            studentName: studentName,
            internalDiplomaId: internalDiplomaId,
            major: major,
            department: department,
            faculty: faculty,
            graduationYear: graduationYear,
            cid: cid,
            timestamp: block.timestamp,
            publisher: msg.sender
        });

        emit DiplomaPublished(key, nim, cid, msg.sender);
    }

    function getRecord(bytes32 key) external view returns (DiplomaRecord memory) {
        require(records[key].timestamp != 0, "Not found");
        return records[key];
    }
}
