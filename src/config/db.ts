import { setServers } from "node:dns";
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const dnsServers = process.env.DNS_SERVERS;
        if (dnsServers) {
            setServers(dnsServers.split(",").map((server) => server.trim()));
        }

        await mongoose.connect(process.env.MONGO_URI!);
        console.log("MongoDB connected successfully.");
    } catch (error) {
        console.error("MongoDB connection failed:- ", error);
        process.exit(1);
    }
};

export default connectDB;