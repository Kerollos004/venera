import React from "react"
import FollowersFeedClient from "../../Components/basiccomponents/FollowersFeedClient"
import Header from "@/app/Components/basiccomponents/Header"
import Footer from "@/app/Components/basiccomponents/Footer"
export default async function FollowersPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    if (!id) {
        return null
    }

    return (
        <>
            <Header />
            <FollowersFeedClient targetUserId={id} />
            <Footer/>
        </>
    )
}
