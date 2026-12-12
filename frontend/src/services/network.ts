// One place for everything that differs between the Onyx testnet and Gno.land mainnet.
// Chosen at build time with VITE_NETWORK ('onyx' or 'mainnet'). Anything else means Onyx.
// The realm paths do not change: they use the deployer's address, which is the same on both.

export type NetworkId = 'onyx' | 'mainnet'

export type NetworkConfig = {
  id: NetworkId
  chainId: string
  chainName: string
  rpcUrl: string
  gnowebUrl: string
  faucetUrl: string | null // mainnet has no faucet
  isTestnet: boolean
  label: string // reads after "the", e.g. "Run on the Onyx testnet"
}

const NETWORKS: Record<NetworkId, NetworkConfig> = {
  onyx: {
    id: 'onyx',
    chainId: 'onyx-1',
    chainName: 'Gno.land Onyx',
    rpcUrl: 'https://rpc.onyx.testnets.gno.land:443',
    gnowebUrl: 'https://onyx.testnets.gno.land',
    faucetUrl: 'https://faucet.gno.land',
    isTestnet: true,
    label: 'Onyx testnet',
  },
  mainnet: {
    id: 'mainnet',
    chainId: 'gnoland-1',
    chainName: 'Gno.land',
    rpcUrl: 'https://rpc.gno.land:443',
    gnowebUrl: 'https://gno.land',
    faucetUrl: null,
    isTestnet: false,
    label: 'Gno.land mainnet',
  },
}

export const NETWORK: NetworkConfig =
  import.meta.env.VITE_NETWORK === 'mainnet' ? NETWORKS.mainnet : NETWORKS.onyx
