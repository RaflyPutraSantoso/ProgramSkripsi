const UniversityDiplomaRecords = artifacts.require("UniversityDiplomaRecords");
module.exports = function (deployer) {
  deployer.deploy(UniversityDiplomaRecords, { gas: 3000000 });
};
