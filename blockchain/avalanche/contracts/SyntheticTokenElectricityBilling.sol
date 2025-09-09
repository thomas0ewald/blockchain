// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SyntheticTokenElectricityBilling
 * @dev Combined synthetic ERC20 token + trust-based electricity billing for testing/demo purposes.
 */
contract SyntheticTokenElectricityBilling {
    // ------------------------
    // ERC20 State
    // ------------------------
    string public name = "Electricity CHF";
    string public symbol = "eCHF";
    uint8 public decimals = 9;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    // ------------------------
    // Billing State
    // ------------------------
    address public owner;

    struct Customer {
        uint256 outstandingBalance;   // amount owed for electricity usage
        uint256 totalKWh;            // total usage recorded
    }

    mapping(address => Customer) public customers;
    mapping(address => bool) public isRegistered;

    event CustomerRegistered(address indexed customer);
    event PaymentMade(address indexed customer, uint256 amount);
    event UsageRecorded(address indexed customer, uint256 kWh, uint256 priceTokens);
    event TokensWithdrawn(address indexed provider, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // ------------------------
    // ERC20 Functions
    // ------------------------

    function _transfer(address from, address to, uint256 value) internal {
        require(balanceOf[from] >= value, "Insufficient balance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
    }

    function transfer(address to, uint256 value) external returns (bool) {
        _transfer(msg.sender, to, value);
        return true;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(allowance[from][msg.sender] >= value, "Allowance exceeded");
        allowance[from][msg.sender] -= value;
        _transfer(from, to, value);
        return true;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        balanceOf[to] += amount;
        totalSupply += amount;
        emit Transfer(address(0), to, amount);
    }

    // Mint synthetic tokens for testing (batch)
    function mintBatch(address[] calldata to, uint256 amount) external onlyOwner {
        for (uint256 i = 0; i < to.length; i++) {
            balanceOf[to[i]] += amount;
            totalSupply += amount;
            emit Transfer(address(0), to[i], amount);
        }
    }

    // ------------------------
    // Billing Functions
    // ------------------------

    function registerCustomer(address[] calldata _customers) external onlyOwner {
        for (uint256 i = 0; i < _customers.length; i++) {
            address customer = _customers[i];
            require(!isRegistered[customer], "Already registered");
            customers[customer] = Customer(0, 0);
            isRegistered[customer] = true;
            emit CustomerRegistered(customer);
        }
    }

    /**
     * Customer makes a payment towards their outstanding balance.
     * Must approve this contract to spend tokens first.
     */
    function makePayment(uint256 amount) external {
        require(amount > 0, "No tokens");
        require(isRegistered[msg.sender], "Not registered");
        require(allowance[msg.sender][address(this)] >= amount, "Not approved");

        _transfer(msg.sender, address(this), amount);

        Customer storage c = customers[msg.sender];
        if (c.outstandingBalance >= amount) {
            c.outstandingBalance -= amount;
        } else {
            // Payment exceeds outstanding balance, set to zero
            c.outstandingBalance = 0;
        }

        emit PaymentMade(msg.sender, amount);
    }

    /**
     * Provider records usage and adds cost to outstanding balance.
     * @param _customer - customer address
     * @param _kWh - usage in kilowatt hours
     * @param _priceTokens - cost in tokens (calculated off-chain)
     */
    function recordUsageAndCharge(address _customer, uint256 _kWh, uint256 _priceTokens) external onlyOwner {
        require(isRegistered[_customer], "Customer not registered");

        Customer storage c = customers[_customer];
        c.outstandingBalance += _priceTokens;
        c.totalKWh += _kWh;

        emit UsageRecorded(_customer, _kWh, _priceTokens);
    }

    /**
     * Get customer's outstanding balance.
     */
    function getOutstandingBalance(address _customer) external view returns (uint256) {
        return customers[_customer].outstandingBalance;
    }

    /**
     * Provider withdraws collected tokens from the contract.
     */
    function withdrawTokens(uint256 amount) external onlyOwner {
        require(balanceOf[address(this)] >= amount, "Not enough tokens");
        _transfer(address(this), owner, amount);
        emit TokensWithdrawn(owner, amount);
    }
}
