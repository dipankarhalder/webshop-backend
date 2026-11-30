import express, {Request, Response} from 'express';
const router = express.Router();

router.get('/api/v1/attributes/ping', (request: Request, response: Response) => {

    let data;
    data = {
        "App Name": "WS-ADMIN-ATTRIBUTES-SERVICE",
        "uptime":"",
        "totalmemory":"",
        "freememory":"",
        "env":"development"
    };
    return response.status(200).send(data);
});

export {router as pingService}