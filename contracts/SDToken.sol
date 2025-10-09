// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title SDToken
 * @dev Minimal ERC20 token with extra helpers used by the game deploy scripts
 */
contract SDToken {
    // ERC20 events
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(
        address indexed owner,
        address indexed spender,
        uint256 value
    );

    // Custom events
    event BridgeAuthorizationUpdated(address indexed bridge, bool authorized);
    event SupportedChainAdded(uint256 indexed chainId);

    // ERC20 storage
    string private _name;
    string private _symbol;
    uint8 private _decimals;
    uint256 private _totalSupply;

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;

    // Admin
    address public owner;

    // Extras for future bridge support (no logic, just storage + admin setters)
    mapping(address => bool) public authorizedBridge;
    mapping(uint256 => bool) public isSupportedChain;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 initialSupply
    ) {
        owner = msg.sender;
        _name = name_;
        _symbol = symbol_;
        _decimals = decimals_;

        uint256 supplyWithDecimals = initialSupply * (10 ** decimals_);
        _mint(msg.sender, supplyWithDecimals);
    }

    // -------- ERC20 view --------
    function name() external view returns (string memory) {
        return _name;
    }

    function symbol() external view returns (string memory) {
        return _symbol;
    }

    function decimals() external view returns (uint8) {
        return _decimals;
    }

    function totalSupply() external view returns (uint256) {
        return _totalSupply;
    }

    function balanceOf(address account) external view returns (uint256) {
        return _balances[account];
    }

    function allowance(
        address tokenOwner,
        address spender
    ) external view returns (uint256) {
        return _allowances[tokenOwner][spender];
    }

    // -------- ERC20 write --------
    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) external returns (bool) {
        uint256 currentAllowance = _allowances[from][msg.sender];
        require(currentAllowance >= amount, "ERC20: insufficient allowance");
        unchecked {
            _approve(from, msg.sender, currentAllowance - amount);
        }
        _transfer(from, to, amount);
        return true;
    }

    // -------- Admin helpers used by scripts --------
    function addSupportedChain(uint256 chainId) external onlyOwner {
        isSupportedChain[chainId] = true;
        emit SupportedChainAdded(chainId);
    }

    function authorizeBridge(
        address bridge,
        bool isAuthorized
    ) external onlyOwner {
        authorizedBridge[bridge] = isAuthorized;
        emit BridgeAuthorizationUpdated(bridge, isAuthorized);
    }

    // Convenience view used by deploy script
    struct TokenInfo {
        string tokenName;
        string tokenSymbol;
        uint256 tokenTotalSupply;
        address tokenOwner;
    }

    function getTokenInfo() external view returns (TokenInfo memory) {
        return
            TokenInfo({
                tokenName: _name,
                tokenSymbol: _symbol,
                tokenTotalSupply: _totalSupply,
                tokenOwner: owner
            });
    }

    // -------- Internal logic --------
    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0) && to != address(0), "ERC20: zero address");
        uint256 fromBal = _balances[from];
        require(fromBal >= amount, "ERC20: transfer exceeds balance");
        unchecked {
            _balances[from] = fromBal - amount;
            _balances[to] += amount;
        }
        emit Transfer(from, to, amount);
    }

    function _mint(address to, uint256 amount) internal {
        require(to != address(0), "ERC20: mint to zero");
        _totalSupply += amount;
        _balances[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function _approve(
        address tokenOwner,
        address spender,
        uint256 amount
    ) internal {
        require(
            tokenOwner != address(0) && spender != address(0),
            "ERC20: zero address"
        );
        _allowances[tokenOwner][spender] = amount;
        emit Approval(tokenOwner, spender, amount);
    }
}

