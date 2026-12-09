import { Info } from 'lucide-react'

// The prize counts mainnet and we cannot tell whether other wallets were funded by their team,
// so the figures are always an estimate, and a preview while the network is a testnet.
function isTestnet(network: string) {
  return /onyx|test|dev/i.test(network)
}

function RetentionLabels({ network }: { network: string }) {
  const chip =
    'inline-flex items-center gap-1.5 rounded-full bg-[#315BFF]/10 px-3 py-1 text-[11px] font-bold text-[#315BFF] dark:bg-[#8EA7FF]/10 dark:text-[#8EA7FF]'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={chip}
        title="We cannot tell whether other wallets were funded by their team, so these numbers are an estimate."
      >
        <Info size={12} />
        Estimate
      </span>

      {isTestnet(network) && (
        <span
          className={chip}
          title="The prize counts mainnet. These figures are from a testnet."
        >
          <Info size={12} />
          Testnet preview
        </span>
      )}
    </div>
  )
}

export default RetentionLabels
