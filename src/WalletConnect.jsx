import { useState, useEffect } from "react";
import { ethers } from "ethers";

function WalletConnect() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [balance, setBalance] = useState(null);

  // Fungsi untuk konek ke MetaMask
  async function connectWallet() {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        const address = accounts[0];
        setWalletAddress(address);
        getBalance(address); // langsung ambil saldo
      } catch (error) {
        console.error("User rejected connection:", error);
      }
    } else {
      alert("MetaMask tidak ditemukan. Silakan install di browser kamu.");
    }
  }

  // Fungsi untuk ambil saldo wallet
  async function getBalance(address) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balanceWei = await provider.getBalance(address);
      const balanceEth = ethers.formatEther(balanceWei);
      setBalance(parseFloat(balanceEth).toFixed(4)); // tampilkan 4 desimal
    } catch (error) {
      console.error("Gagal mengambil saldo:", error);
    }
  }

  // Kalau user ganti akun di MetaMask, update otomatis
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          getBalance(accounts[0]);
        } else {
          setWalletAddress(null);
          setBalance(null);
        }
      });
    }
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "80px" }}>
      <h1>💰 Web3 Wallet Balance</h1>

      {walletAddress ? (
        <div>
          <p>✅ Terhubung dengan:</p>
          <p style={{ fontWeight: "bold" }}>{walletAddress}</p>

          {balance ? (
            <p>
              💎 Saldo: <strong>{balance} ETH</strong>
            </p>
          ) : (
            <p>Memuat saldo...</p>
          )}
        </div>
      ) : (
        <button onClick={connectWallet}>Connect MetaMask</button>
      )}
    </div>
  );
}

export default WalletConnect;
