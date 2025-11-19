import { useMemo, useState } from 'react';
import { formatUnits, parseUnits } from 'viem';
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi';
import peggedAbi from '../lib/abi/PeggedToken.json';
import usdtAbi from '../lib/abi/USDT.json';

const PEGGED_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_PEGGED_TOKEN_ADDRESS;
const USDT_ADDRESS = process.env.NEXT_PUBLIC_USDT_ADDRESS;
const PRICE_FROM_ENV = process.env.NEXT_PUBLIC_PRICE_PER_TOKEN;
const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 11155111);

export default function Home() {
  const [amount, setAmount] = useState('10');
  const [txHash, setTxHash] = useState();
  const { address, isConnected } = useAccount();
  const { connect, connectors, status: connectStatus, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: pricePerToken } = useReadContract({
    address: PEGGED_TOKEN_ADDRESS,
    abi: peggedAbi,
    functionName: 'pricePerToken',
    chainId: CHAIN_ID,
    query: { enabled: Boolean(PEGGED_TOKEN_ADDRESS) },
  });
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: USDT_ADDRESS,
    abi: usdtAbi,
    functionName: 'allowance',
    args: [address || '0x0000000000000000000000000000000000000000', PEGGED_TOKEN_ADDRESS],
    chainId: CHAIN_ID,
    query: { enabled: Boolean(address && USDT_ADDRESS && PEGGED_TOKEN_ADDRESS) },
  });

  const { writeContractAsync, isPending, error: writeError } = useWriteContract();
  const { isLoading: txLoading, isSuccess: txSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const usdtDecimals = 6;
  const computedPrice = pricePerToken ?? (PRICE_FROM_ENV ? BigInt(PRICE_FROM_ENV) : undefined);

  const mintEstimate = useMemo(() => {
    if (!computedPrice) return '-';
    const spend = parseFloat(amount || '0');
    if (Number.isNaN(spend)) return '-';
    const tokens = (spend * 10 ** usdtDecimals * 1e18) / Number(computedPrice);
    if (!Number.isFinite(tokens)) return '-';
    return (tokens / 1e18).toFixed(4);
  }, [amount, computedPrice]);

  const needsApproval = useMemo(() => {
    if (!allowance) return true;
    try {
      const spend = parseUnits(amount || '0', usdtDecimals);
      return allowance < spend;
    } catch (e) {
      return true;
    }
  }, [allowance, amount]);

  const handleApprove = async () => {
    const spend = parseUnits(amount || '0', usdtDecimals);
    const hash = await writeContractAsync({
      address: USDT_ADDRESS,
      abi: usdtAbi,
      functionName: 'approve',
      args: [PEGGED_TOKEN_ADDRESS, spend],
      chainId: CHAIN_ID,
    });
    setTxHash(hash);
    await refetchAllowance();
  };

  const handleBuy = async () => {
    const spend = parseUnits(amount || '0', usdtDecimals);
    const hash = await writeContractAsync({
      address: PEGGED_TOKEN_ADDRESS,
      abi: peggedAbi,
      functionName: 'buy',
      args: [spend],
      chainId: CHAIN_ID,
    });
    setTxHash(hash);
  };

  return (
    <main className="container">
      <header>
        <div>
          <p className="eyebrow">USDT Pegged Token</p>
          <h1>Buy the ratio-pegged ERC20 directly</h1>
          <p className="muted">
            The contract enforces a fixed USDT price per token. Connect your wallet, approve USDT, and buy in one click.
          </p>
        </div>
        <div>
          {!isConnected ? (
            connectors.map((connector) => (
              <button key={connector.uid} onClick={() => connect({ connector })} disabled={connectStatus === 'pending'}>
                {connectStatus === 'pending' ? 'Connecting...' : `Connect ${connector.name}`}
              </button>
            ))
          ) : (
            <div className="pill">
              <span>{address}</span>
              <button onClick={() => disconnect()}>Disconnect</button>
            </div>
          )}
          {connectError && <p className="error">{connectError.message}</p>}
        </div>
      </header>

      <section className="panel">
        <div className="row">
          <label>Spend (USDT)</label>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="10" />
        </div>
        <div className="row">
          <label>Price per token</label>
          <p className="muted">
            {computedPrice ? `${formatUnits(computedPrice, usdtDecimals)} USDT` : 'Set NEXT_PUBLIC_PRICE_PER_TOKEN or connect' }
          </p>
        </div>
        <div className="row">
          <label>Estimated tokens</label>
          <p>{mintEstimate}</p>
        </div>
        <div className="actions">
          <button disabled={!isConnected || isPending || txLoading} onClick={handleApprove}>
            {isPending && needsApproval ? 'Approving...' : 'Approve USDT'}
          </button>
          <button disabled={!isConnected || needsApproval || isPending || txLoading} onClick={handleBuy}>
            {isPending && !needsApproval ? 'Submitting...' : 'Buy Tokens'}
          </button>
        </div>
        {writeError && <p className="error">{writeError.shortMessage || writeError.message}</p>}
        {txHash && (
          <p className="muted">
            Tx hash: <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer">{txHash}</a>
          </p>
        )}
        {txLoading && <p className="muted">Waiting for confirmation...</p>}
        {txSuccess && <p className="success">Transaction confirmed!</p>}
      </section>
    </main>
  );
}
