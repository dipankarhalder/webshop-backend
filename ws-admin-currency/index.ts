import { app } from './app';
import { connectToDatabase } from './middlewares/mongo-connect';

const start = async () => {
    try {
        await connectToDatabase();
        console.log('ws-admin-currency: Connected to MongoDB.');
    } catch (err) {
        console.error('ws-admin-currency: MongoDB connection error:', err);
    }

    app.listen(3000, () => {
        console.log('ws-admin-currency running at port number 3000.');
    });
};

start();
