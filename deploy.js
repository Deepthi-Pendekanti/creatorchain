const fs = require('fs');
const solc = require('solc');
const { Web3 } = require('web3');

// Change this if your Ganache port is different
const web3 = new Web3('http://127.0.0.1:7545');

// Read contract
const source = fs.readFileSync('./contracts/CreatorChain.sol', 'utf8');

// Compile
const input = {
  language: 'Solidity',
  sources: {
    'CreatorChain.sol': { content: source },
  },
  settings: {
    outputSelection: {
      '*': {
        '*': ['abi', 'evm.bytecode'],
      },
    },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (!output.contracts) {
  console.error("❌ Compilation failed");
  console.log(output.errors);
  process.exit(1);
}

const contractFile = output.contracts['CreatorChain.sol']['CreatorChain'];

const abi = contractFile.abi;
const bytecode = contractFile.evm.bytecode.object;

async function deploy() {
  const accounts = await web3.eth.getAccounts();

  console.log("Deploying from:", accounts[0]);

  const contract = new web3.eth.Contract(abi);

  const deployed = await contract.deploy({
    data: bytecode,
  }).send({
    from: accounts[0],
    gas: 6000000,
  });

  console.log("✅ Contract deployed at:", deployed.options.address);
}

deploy();