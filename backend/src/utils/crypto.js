import crypto from 'crypto'

export const generateNonce = () => {
  return crypto.randomBytes(16).toString('hex')
}

export const calculateFileHash = async (buffer) => {
  return crypto
    .createHash('sha256')
    .update(buffer)
    .digest('hex')
}

export const formatAddress = (address) => {
  return address?.toLowerCase() || ''
}

export const isValidEthereumAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

export const weiToEth = (wei) => {
  return parseFloat(wei) / 10 ** 18
}

export const ethToWei = (eth) => {
  return parseFloat(eth) * 10 ** 18
}
