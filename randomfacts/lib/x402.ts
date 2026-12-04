import { x402ResourceServer } from "@x402/next"
import { HTTPFacilitatorClient } from "@x402/core/http"
import { ExactEvmScheme } from "@x402/evm/exact/server"
import { builderCodeResourceServerExtension } from "@x402/extensions/builder-code"
import { bazaarResourceServerExtension } from "@x402/extensions/bazaar"

/**
 * Base mainnet network id (CAIP-2).
 * USDC payments settle here through the PayAI facilitator.
 */
export const BASE_MAINNET = "eip155:8453" as const

/**
 * The wallet that receives the USDC for each paid request.
 * Read from the environment — never hardcode a receiving address.
 */
export const PAY_TO_ADDRESS = process.env.PAY_TO_ADDRESS ?? "0x0000000000000000000000000000000000000000"

/**
 * ERC-8021 Base Builder Code (app code "a") attributed on every settlement.
 * Read from the environment; replace the placeholder with your real code
 * (from https://dashboard.base.org → Settings → Builder Codes).
 */
export const MY_BUILDER_CODE = process.env.BUILDER_CODE ?? "bc_your_code"

/**
 * Price per request, expressed in USD. The PayAI facilitator resolves "$" prices
 * to USDC on Base mainnet.
 */
export const PRICE = "$0.5" as const

/**
 * PayAI's public facilitator verifies and settles payments on Base mainnet.
 */
const facilitatorClient = new HTTPFacilitatorClient({
  url: "https://facilitator.payai.network",
})

/**
 * Shared x402 resource server:
 * - settles "exact" EVM payments on Base mainnet,
 * - attributes payments to the Builder Code (ERC-8021),
 * - declares Bazaar discovery metadata so agents can find the endpoint.
 */
export const resourceServer = new x402ResourceServer(facilitatorClient)
  .register(BASE_MAINNET, new ExactEvmScheme())
  .registerExtension(builderCodeResourceServerExtension)
  .registerExtension(bazaarResourceServerExtension)
