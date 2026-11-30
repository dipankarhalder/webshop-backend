import { app } from './app';
import { connectToDatabase } from './middlewares/mongo-connect';

const start = async () => {
    try {
        await connectToDatabase();
        console.log('ws-admin-items: Connected to MongoDB.');
    } catch (err) {
        console.error('ws-admin-items: MongoDB connection error:', err);
    }

    app.listen(3000, () => {
        console.log('ws-admin-items running at port number 3000.');
    });
};

start();
