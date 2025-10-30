import { useState, useEffect } from "react";
import { ethers } from "ethers";
import abi from "./abi.json";

const contractAddress = "0x313208fBEDC2991713607a206F593b0b2dEf5Fbf"; // GBT kamu

export default function App() {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  // === Connect Wallet ===
  const connectWallet = async () => {
    if (!window.ethereum) return alert("MetaMask belum terpasang");
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(accounts[0]);
  };

  // === Load Balance ===
  const loadBalance = async () => {
    if (!window.ethereum || !account) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const balance = await contract.balanceOf(account);
    setBalance(ethers.formatUnits(balance, 18));
  };

  // === Transfer Token ===
  const transferTokens = async () => {
    if (!window.ethereum) return alert("MetaMask belum terpasang");
    if (!recipient || !amount) return alert("Isi alamat dan jumlah token");

    try {
      setIsTransferring(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, abi, signer);

      const tx = await contract.transfer(recipient, ethers.parseUnits(amount, 18));
      await tx.wait();

      alert("Transfer berhasil 🎉");
      setRecipient("");
      setAmount("");
      loadBalance(); // refresh saldo
    } catch (err) {
      console.error(err);
      alert("Gagal transfer token ❌");
    } finally {
      setIsTransferring(false);
    }
  };

  useEffect(() => {
    connectWallet();
  }, []);

  useEffect(() => {
    if (account) loadBalance();
  }, [account]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        🚀 Gabriel Token dApp
      </h1>

      <div className="bg-white/20 backdrop-blur-md p-6 rounded-2xl shadow-lg w-[400px] text-center">
        <p className="text-sm mb-1">Connected:</p>
        <p className="text-xs truncate mb-4">{account}</p>
        <p className="font-semibold">Balance: {balance || 0} GBT</p>
      </div>

      {/* === FORM TRANSFER === */}
      <div className="bg-white/20 backdrop-blur-md p-6 rounded-2xl shadow-lg w-[400px] mt-6">
        <h2 className="text-lg font-semibold mb-4">Transfer GBT</h2>
        <input
          type="text"
          placeholder="Recipient address"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className="w-full p-2 rounded-md mb-3 text-black"
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full p-2 rounded-md mb-4 text-black"
        />
        <button
          onClick={transferTokens}
          disabled={isTransferring}
          className="w-full bg-purple-600 hover:bg-purple-700 transition text-white py-2 rounded-lg font-semibold"
        >
          {isTransferring ? "Transferring..." : "Send Token"}
        </button>
      </div>
    </div>
  );
}
