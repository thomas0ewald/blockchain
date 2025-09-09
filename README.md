# npl-blockchain-starter

## Licenses

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE.md) file for details.

The NPL Runtime is licensed under the NOUMENA Developer License - see the [NPL RUNTIME DEVELOPER
LICENSE AND TERMS OF USE](https://documentation.noumenadigital.com/licenses/npl-runtime-dev/) page for details.

The blockchain connector is licensed under a stricter license - see
the [BLOCKCHAIN_CONNECTOR_LICENSE](CONNECTOR_SUITE_LICENSE.md) file for details.

## Purpose

This project demonstrates how to build an energy billing system using the NPL Runtime, a blockchain, and a React
frontend. It simulates IoT devices sending consumption data, processes the data using the NPL Runtime, and interacts
with a blockchain smart contract to handle billing. Each architecture component is containerized using Docker and
orchestrated with Docker Compose, and is represented by one or more users in the Keycloak IAM service.
This repository is a starter project that you can use as template for your own projects during the HSLU blockchain week.
Going further, the use of the blockchain connector requires a commercial license.

## Architecture

**Components:**

- **Node-RED**: Simulates IoT devices sending consumption data
- **UI (Frontend)**: React dashboard for monitoring and control
- **IAM (Keycloak)**: OAuth 2.0 authentication and authorization
- **NPL Runtime**: Business logic engine processing consumption events
- **Blockchain Connector**: Interface between NPL and smart contracts
- **Blockchain**: Local Hardhat / Avalanche network hosting the ERC-20 contract

![flow](docs/flows-sequence.png)

### Node-RED

Node-RED is a flow-based programming tool that allows you to connect devices, APIs, and services together. It is used to
simulate IoT devices sending consumption data.

Two flows are implemented:

1. **Consumption data flow**: Node-RED fetches the list of devices from the NPL API and sends consumption data to the
   NPL API for each device.
2. **Market price flow**: Node-RED fetches the market price protocol from the NPL API and sends the market price to the
   NPL API.

Node-RED is implemented in the `node-red` folder.

### UI (Frontend)

The frontend is a React application that allows you to monitor and control the energy billing system.

1. **Login**: The user can log in using the Keycloak IAM service.
2. **Device list**: The user can see the list of devices and their consumption data.
3. **Market price**: The user can see the market price and the price of the energy.
4. **Smart contract**: The user can see the blockchain smart contract and the balance of the wallet.

The frontend is implemented in the `frontend` folder.

### IAM (Keycloak)

Keycloak is an open source Identity and Access Management solution for modern applications and services.

Keycloak is implemented in the `keycloak` folder.

Keycloak is configured by the `keycloak-provisioning` service in the folder `keycloak-provisioning`. It is used to
provision the users and the roles.

### NPL Runtime

The NPL Runtime is the business logic engine that processes the consumption events and the market price.

The NPL Runtime is implemented in the `npl` folder. It relies on the NPL Runtime docker image which is available to you
under a [development license](https://documentation.noumenadigital.com/licenses/).

### Blockchain Connector

The blockchain connector requires a wallet to be created and funded. Once created, insert the wallet address in the
`.env` file in the folder matching the blockchain you are using within the `blockchain` folder.

It can deploy the smart contract to the blockchain and send transactions to the blockchain from the `blockchain` folder.

The blockchain connector is the interface between the NPL Runtime and the blockchain. It uses a docker image available
to you specifically for the duration of this project under a stricter short-term license.

### Blockchain

The blockchain is a decentralized network of nodes that are used to store the smart contract and the transactions.

For this project, the Avalanche network or a local Hardhat network is used.

## Codespaces prerequisites

When using codespaces, open the npl-blockchain-starter repository, click the "Use this template" button and click on the "Open in Codespaces" button.

When the codespace is ready, you can run the following commands to install the prerequisites:

```shell
export GITHUB_USER_NAME=your_github_username
export GITHUB_USER_PASS=your_personal_access_token
./install.sh
```

This will install the prerequisites.

## Local development prerequisites

### Clone the repository

If you don't have one already, create a Personal Access Token (PAT) from the
dedicated [GitHub settings page](https://github.com/settings/tokens) with the permissions

- repo (whole section)
- read:packages

Store it safely as you will need it to clone the repository. To store the credentials in your shell environment, you can
use:

```shell
export GITHUB_USER_NAME=your_github_username
export GITHUB_USER_PASS=your_personal_access_token
```

Then clone the repository using:

```shell
git clone https://github.com/NoumenaDigital/npl-blockchain-starter.git
```

### Docker login

Ensure you are logged in to ghcr docker repository to pull the blockchain connector image. You can use a personal access
token as password.

More information can be
found [here](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).
See below to store the credentials in your shell environment.

```shell
echo "$GITHUB_USER_PASS" | docker login ghcr.io -u "$GITHUB_USER_NAME" --password-stdin
```

### Java Installation

#### macOS

1. **Using Homebrew (Recommended):**
   ```shell
   # Install Homebrew if not already installed
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   
   # Install Java (OpenJDK)
   brew install openjdk@24
   
   # Add Java to your PATH
   echo 'export PATH="/opt/homebrew/opt/openjdk@11/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc
   ```

2. **Manual Installation:**
   - Download OpenJDK from [https://adoptium.net/](https://adoptium.net/)
   - Choose the appropriate macOS installer for your architecture (Intel/Apple Silicon)
   - Run the installer and follow the setup wizard
   - Add Java to your PATH in `~/.zshrc` or `~/.bash_profile`

#### Windows

1. **Using Chocolatey (Recommended):**
   ```powershell
   # Install Chocolatey if not already installed
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   
   # Install Java
   choco install openjdk
   ```

2. **Manual Installation:**
   - Download OpenJDK from [https://adoptium.net/](https://adoptium.net/)
   - Choose the Windows installer (.msi file)
   - Run the installer and follow the setup wizard
   - The installer will automatically set up the JAVA_HOME environment variable

### Maven Installation

#### macOS

1. **Using Homebrew (Recommended):**
   ```shell
   brew install maven
   ```

2. **Manual Installation:**
   - Download Maven from [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi)
   - Extract the archive to `/opt/apache-maven-3.x.x`
   - Add Maven to your PATH:
     ```shell
     echo 'export PATH="/opt/apache-maven-3.x.x/bin:$PATH"' >> ~/.zshrc
     source ~/.zshrc
     ```

#### Windows

1. **Using Chocolatey (Recommended):**
   ```powershell
   choco install maven
   ```

2. **Manual Installation:**
   - Download Maven from [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi)
   - Extract the archive to `C:\Program Files\Apache\apache-maven-3.x.x`
   - Add Maven to your system PATH:
      - Open System Properties → Advanced → Environment Variables
      - Add `C:\Program Files\Apache\apache-maven-3.x.x\bin` to the PATH variable

### Docker Installation

#### macOS

1. **Using Homebrew (Recommended):**
   ```shell
   brew install --cask docker
   ```

2. **Manual Installation:**
   - Download Docker Desktop
     from [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
   - Choose the appropriate installer for your Mac (Intel or Apple Silicon)
   - Run the installer and follow the setup wizard
   - Start Docker Desktop from Applications

#### Windows

1. **Using Chocolatey (Recommended):**
   ```powershell
   choco install docker-desktop
   ```

2. **Manual Installation:**
   - Download Docker Desktop
     from [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
   - Run the installer and follow the setup wizard
   - Restart your computer when prompted
   - Start Docker Desktop from the Start menu

### Node.js Installation

#### macOS

1. **Using Homebrew (Recommended):**
   ```shell
   brew install node
   ```

2. **Manual Installation:**
   - Download Node.js from [https://nodejs.org/en/download/](https://nodejs.org/en/download/)
   - Run the installer and follow the setup wizard
   - Add Node.js to your PATH in `~/.zshrc` or `~/.bash_profile`

#### Windows

1. **Using Chocolatey (Recommended):**
   ```powershell
   choco install nodejs
   ```

2. **Manual Installation:**

   - Download Node.js from [https://nodejs.org/en/download/](https://nodejs.org/en/download/)
   - Run the installer and follow the setup wizard
   - Add Node.js to your PATH in `%USERPROFILE%\.bashrc` or `%USERPROFILE%\.bash_profile`

### Verify Installation

After installation, verify that both Java and Maven are properly installed:

```shell
java -version
mvn -version
```

Verify Docker installation:

```shell
docker --version
docker compose version
```

Verify Node.js installation:

```shell
node -v
npm -v
```

> If you get `UnauthorizedAccess` in PowerShell when running `npm` on Windows, execute
`Set-ExecutionPolicy RemoteSigned`

Start the application in the background, building images if necessary.

```shell
# compile smart contract 
cd blockchain/avalanche
npm install
npx hardhat compile
cd -
# build and run docker project
docker compose up -d --build
```

Running the frontend

```shell
cd frontend
npm install
npm run dev
```

To stop the frontend, press `Ctrl+C` in the terminal.

Stop the application and remove containers, networks, and volumes.

```shell
docker compose down -v --remove-orphans
```

## Blockchain wallet creation

The blockchain connector requires wallets to be created and funded. Once created, insert the wallet address in the
`.env` file in the folder matching the blockchain you are using within the `blockchain` folder, e.g.
`blockchain/avalanche/.env`. A `.env.template` file is provided for each blockchain.

### Avalanche integration prerequisites

For the purposes of this project, you will need to create a total of **four wallets**:

- **1 main wallet**: This wallet will be used for contract deployment and as the owner/administrator.
- **3 customer wallets**: Each of these will represent a separate customer in the system.

All wallets must be created manually (e.g., using MetaMask or another wallet tool). After creation, each wallet
address should be added to the appropriate configuration files:

- Public keys (wallet addresses) should be added to npl/src/main/npl/iot_steering/Setup.npl
- Owner wallet public and private keys should be added to .env OWNER_PRIVATE_KEY and OWNER_ADDRESS

> **Important:** All wallets must be funded with test AVAX (on Fuji) by Noumena before they
> can be used for contract deployment or transactions.

### Using MetaMask with Avalanche Fuji Testnet

To interact with the blockchain, you need a wallet. We recommend MetaMask.

#### 1. Install MetaMask

- Go to [https://metamask.io/](https://metamask.io/) and install the browser extension for your browser (Chrome,
  Firefox, Edge, or Brave).

#### 2. Create a Wallet

- Open MetaMask and follow the instructions to create a new wallet.
- Securely back up your seed phrase. **Do not share it with anyone.**

#### 3. Connect MetaMask to Avalanche Fuji Testnet

- Open MetaMask and click the network dropdown at the top.
- Click "Add network" or "Add network manually".
- Enter the following details:

   - **Network Name:** Avalanche Fuji C-Chain
   - **New RPC URL:** https://api.avax-test.network/ext/bc/C/rpc
   - **Chain ID:** 43113
   - **Currency Symbol:** AVAX
   - **Block Explorer URL:** https://testnet.snowtrace.io/

- Save the network. Now you can switch to the Avalanche Fuji C-Chain network in MetaMask.

#### 4. Get Test AVAX

- Request from Noumena to fund your wallet with test AVAX.

## Connecting the frontend to the backend

The interface between the frontend and backend can be generated from the NPL code. Please run the following commands
when NPL code is changed.

### Producing the backend API specification

From the npl folder.

```shell
mvn clean package
```

### Generating the frontend API client

From the frontend folder.

```shell
npm install
npm run generate-client
```

The generated client is in the `frontend/src/api-client` folder.

## Addresses and ports

- localhost:12000 - NPL API service
- localhost:12001 - NPL API service with proxy
- localhost:11000 - Keycloak IAM service
- localhost:1880 - Node-RED service
- localhost:5173 - Frontend service
