import express, {Request, Response} from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/api/v1/auth/signout', (request: Request, response: Response) => {

    let data;
    if(!request.session?._ajwt) {
        data = {
            'status': 0,
            'data': [],
            'message': 'Unauthorized Access'
        };

        return response.status(404).send(data);
    }

    request.session._ajwt = null;
    data = {
        'status': 1,
        'data': [],
        'message': 'Admin successfully logged out.'
    }
    return response.status(404).send(data);
    
});

export {router as signoutUserRouter}