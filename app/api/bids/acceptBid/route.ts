import { PrismaClient, BidStatus } from '@prisma/client'

const prisma = new PrismaClient()

// POST /api/bids/accept?collection_id=<id>&bid_id=<id>
// accept bid (should reject other bids)
export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const collectionId = url.searchParams.get('collection_id')
  const bidId = url.searchParams.get('bid_id')

  // Check for invalid input
  if (!collectionId || !bidId) {
    return new Response("collection_id and bid_id required", { status: 400 })
  }

  // Accept the chosen bid
  await prisma.bid.update({
    where: { id: bidId },
    data: { status: BidStatus.ACCEPTED }
  })

  // Reject all other bids for the same collection
  await prisma.bid.updateMany({
    where: { collection_id: collectionId, id: { not: bidId } },
    data: { status: BidStatus.REJECTED }
  })

  return new Response(JSON.stringify({ message: 'Bid accepted and others rejected' }), { status: 200 })
}