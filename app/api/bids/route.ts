import { PrismaClient, BidStatus } from '@prisma/client'

const prisma = new PrismaClient()


// GET /api/bids?collection_id=<id>
// list of bids, params: collection_id
export async function GET(request: Request) {
  const url = new URL(request.url)
  const collectionId = url.searchParams.get('collection_id')

  if (!collectionId) {
    return new Response("collection_id is required", { status: 400 })
  }

  const bids = await prisma.bid.findMany({
    where: { collection_id: collectionId },
    orderBy: { price: 'desc' }
  })

  return new Response(JSON.stringify(bids), { status: 200 })
}


// POST /api/bids
// create bid
export async function POST(request: Request) {
  const data = await request.json()
  const bid = await prisma.bid.create({ data })
  return new Response(JSON.stringify(bid), { status: 201 })
}


// PUT /api/bids?id=<id>
// update bid
export async function PUT(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')
  const data = await request.json()

  const bid = await prisma.bid.update({ where: { id: id! }, data })
  return new Response(JSON.stringify(bid), { status: 200 })
}


// DELETE /api/bids?id=<id>
// delete bid
export async function DELETE(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')

  await prisma.bid.delete({ where: { id: id! } })
  return new Response(JSON.stringify({ message: 'Deleted' }), { status: 200 })
}