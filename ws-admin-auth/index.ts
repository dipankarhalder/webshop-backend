import { app } from './app';
import { connectToDatabase } from './middlewares/mongo-connect';

const start = async () => {
    try {
        await connectToDatabase();
        console.log('ws-admin-auth: Connected to MongoDB.');
    } catch (err) {
        console.error('ws-admin-auth: MongoDB connection error:', err);
    }

    app.listen(3000, () => {
        console.log('ws-admin-auth running at port number 3000.');
    });
};

start();
