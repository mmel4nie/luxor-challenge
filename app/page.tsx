"use client"

import { useEffect, useState } from "react"

interface Bid {
  id: string
  price: number
  status: "PENDING" | "ACCEPTED" | "REJECTED"
  user_id: string
}

interface Collection {
  id: string
  name: string
  descriptions: string
  price: number
  stocks: number
  bids: Bid[]
}

export default function Home() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(false)

  // Fetch collections + bids
  useEffect(() => {
    async function fetchData() {
      const colRes = await fetch("/api/collections")
      const colData = await colRes.json()

      // Fetch bids for each collection
      const collectionsWithBids = await Promise.all(
        colData.map(async (col: any) => {
          const bidRes = await fetch(`/api/bids?collection_id=${col.id}`)
          const bids = await bidRes.json()
          return { ...col, bids }
        })
      )

      setCollections(collectionsWithBids)
    }

    fetchData()
  }, [])

  // Accept Bid
  const acceptBid = async (collectionId: string, bidId: string) => {
    setLoading(true)

    await fetch(
      `/api/bids/acceptBid?collection_id=${collectionId}&bid_id=${bidId}`,
      { method: "POST" }
    )

    // Update local state instantly
    setCollections(prev =>
      prev.map(col => {
        if (col.id !== collectionId) return col

        return {
          ...col,
          bids: col.bids.map(b =>
            b.id === bidId
              ? { ...b, status: "ACCEPTED" }
              : { ...b, status: "REJECTED" }
          )
        }
      })
    )

    setLoading(false)
  }

  // Reject Bid
  const rejectBid = async (collectionId: string, bidId: string) => {
    setLoading(true)

    await fetch(`/api/bids?id=${bidId}`, {
      method: "PUT",
      body: JSON.stringify({ status: "REJECTED" }),
    })

    setCollections(prev =>
      prev.map(col => {
        if (col.id !== collectionId) return col

        return {
          ...col,
          bids: col.bids.map(b =>
            b.id === bidId ? { ...b, status: "REJECTED" } : b
          )
        }
      })
    )
    setLoading(false)
  }

  // delete collection
  const deleteCollection = async (collectionId: string) => {
  const confirmed = confirm("Are you sure you want to delete this collection?")
  if (!confirmed) return

    try {
      const res = await fetch(`/api/collections?id=${collectionId}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete")

      // Remove from UI immediately
      setCollections(prev =>
        prev.filter(col => col.id !== collectionId)
      )

    } catch (error) {
      console.error(error)
      alert("Error deleting collection")
    }
  }

  // update collection
  const updateCollection = async (collection: Collection) => {
    const newName = prompt("New name:", collection.name)
    if (!newName) return

    const newDescription = prompt("New description:", collection.descriptions)
    if (!newDescription) return

    const newPrice = prompt("New price:", collection.price.toString())
    if (!newPrice) return

    const newStocks = prompt("New stocks:", collection.stocks.toString())
    if (!newStocks) return

    try {
      const res = await fetch(`/api/collections?id=${collection.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newName,
          descriptions: newDescription,
          price: parseFloat(newPrice),
          stocks: parseInt(newStocks),
        }),
      })

      if (!res.ok) throw new Error("Failed to update")

      const updated = await res.json()

      // Update UI instantly
      setCollections(prev =>
        prev.map(col =>
          col.id === collection.id ? { ...col, ...updated } : col
        )
      )

    } catch (error) {
      console.error(error)
      alert("Error updating collection")
    }
  }

  // create new collection
  const createCollection = async () => {
    const name = prompt("Collection name:")
    if (!name) return

    const descriptions = prompt("Description:")
    if (!descriptions) return

    const priceInput = prompt("Price:")
    if (!priceInput) return

    const stocksInput = prompt("Stocks:")
    if (!stocksInput) return

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          descriptions,
          price: parseFloat(priceInput),
          stocks: parseInt(stocksInput),
        }),
      })

      if (!res.ok) throw new Error("Failed to create collection")

      const newCollection = await res.json()

      // Add empty bids array since your UI expects it
      newCollection.bids = []

      // Update UI instantly
      setCollections(prev => [newCollection, ...prev])

    } catch (error) {
      console.error(error)
      alert("Error creating collection")
    }
  }



  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-5xl flex-col py-16 px-8 bg-white dark:bg-black">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Collections & Bids</h1>
          <button
            onClick={createCollection}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
            Create
          </button>
        </div>

        {collections.map(collection => (
          <div key={collection.id} className="mb-6 border p-4 rounded-md">

            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{collection.name}</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => updateCollection(collection)}
                  className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                  Edit
                </button>

                <button
                  onClick={() => deleteCollection(collection.id)}
                  className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition">
                    Delete
                </button>
              </div>
            </div>

            <p>{collection.descriptions}</p>
            <p>Price: ${collection.price}</p>
            <p>Stocks: {collection.stocks}</p>

            <div className="mt-4 ml-4">
              <h3 className="font-semibold">Bids:</h3>

              {collection.bids.map(bid => (
                <div
                  key={bid.id}
                  className="flex justify-between items-center border-b py-1"
                >
                  <span>
                    ${bid.price.toFixed(2)} ({bid.status})
                  </span>

                  <div className="flex gap-2">
                    {bid.status === "PENDING" && (
                      <button
                        disabled={loading}
                        onClick={() => acceptBid(collection.id, bid.id)}
                        className="px-2 py-1 bg-green-500 text-white rounded"
                      >
                        Accept
                      </button>
                    )}

                    {bid.status === "PENDING" && (
                      <button
                        disabled={loading}
                        onClick={() => rejectBid(collection.id, bid.id)}
                        className="px-2 py-1 bg-yellow-500 text-white rounded"
                      >
                        Reject
                      </button>
                    )}
                  </div>

                </div>
              ))}
            </div>

          </div>
        ))}
      </main>
    </div>
  )
}
