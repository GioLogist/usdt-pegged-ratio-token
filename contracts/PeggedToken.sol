// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title PeggedToken
/// @notice ERC20 token whose minting price is fixed against a USDT-pegged stablecoin.
contract PeggedToken is ERC20, Ownable {
    IERC20 public immutable usdt;
    address public treasury;

    /// @notice Price denominated in the smallest USDT unit (e.g., 6 decimals) per whole token (10**decimals()).
    uint256 public pricePerToken;

    event PriceUpdated(uint256 newPricePerToken);
    event TreasuryUpdated(address indexed newTreasury);

    error InvalidParameter();
    error ZeroMintAmount();

    constructor(
        string memory name_,
        string memory symbol_,
        address usdtToken,
        uint256 pricePerToken_,
        address treasury_
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        if (usdtToken == address(0) || pricePerToken_ == 0 || treasury_ == address(0)) {
            revert InvalidParameter();
        }
        usdt = IERC20(usdtToken);
        pricePerToken = pricePerToken_;
        treasury = treasury_;
    }

    /// @notice Purchase pegged tokens by transferring the required USDT from the caller to the treasury.
    /// @param usdtAmount Amount of USDT (smallest units) the buyer wants to spend.
    function buy(uint256 usdtAmount) external {
        uint256 mintAmount = _tokensForUsdt(usdtAmount);
        if (mintAmount == 0) {
            revert ZeroMintAmount();
        }
        bool transferred = usdt.transferFrom(msg.sender, treasury, usdtAmount);
        require(transferred, "USDT transfer failed");
        _mint(msg.sender, mintAmount);
    }

    /// @notice Set a new treasury to receive USDT proceeds.
    function setTreasury(address newTreasury) external onlyOwner {
        if (newTreasury == address(0)) revert InvalidParameter();
        treasury = newTreasury;
        emit TreasuryUpdated(newTreasury);
    }

    /// @notice Update pricePerToken to reflect a new peg ratio.
    function setPricePerToken(uint256 newPricePerToken) external onlyOwner {
        if (newPricePerToken == 0) revert InvalidParameter();
        pricePerToken = newPricePerToken;
        emit PriceUpdated(newPricePerToken);
    }

    function _tokensForUsdt(uint256 usdtAmount) internal view returns (uint256) {
        // pricePerToken is expressed as USDT smallest units per token (10**decimals()).
        // For ERC20 default decimals (18), minted = usdtAmount * 10**18 / pricePerToken.
        return (usdtAmount * (10 ** decimals())) / pricePerToken;
    }
}
