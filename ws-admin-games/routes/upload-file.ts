import express, {Request, Response} from 'express';
import multer from 'multer';

import {currentUser} from '../middlewares/current-user';
import {validateFile} from '../middlewares/validate-file';

const router = express.Router();

const storageEngine = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './public/images')
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '--' + file.originalname);
    }
});

const upload = multer({
    storage: storageEngine
});

let URL = 'http://127.0.0.1:3000/images';
router.post('/api/v1/upload/single', currentUser, upload.single('game_banner_image'), (request: Request, response: Response) => {
    
    let data;
    /********************************************************************************************************** */
    if(request.currentUser == null) {
        data = {
            'status': request.currentUser == null ? 0 : 1,
            'data': request.currentUser || [],
            'message': request.currentUser == null ? 'Unauthorized Access' : 'Authorized Access'
        }
        return response.status(401).send(data);
    }
    /********************************************************************************************************** */
    try {
        if(request.file?.filename != undefined) {
            let filename = request.file?.filename;
            data = {
                'status': 1,
                'image_url': URL+'/'+filename,
                'message': ''
            };
            return response.status(200).send(data);
        } else {
            data = {
                'status': 0,
                'image_url': '',
                'message': 'Image upload error'
            };
            return response.status(500).send(data);
        }
    } catch(error) {
        data = {
            'status': 1,
            'image_url': '',
            'message': 'ERROR: Check the code - '+error
        };
        return response.status(500).send(data);
    }
});



router.post('/api/v1/upload/multiple', currentUser, upload.array('home_slider_images', 10), (request: Request, response: Response) => {
    let data;
    /********************************************************************************************************** */
    if(request.currentUser == null) {
        data = {
            'status': request.currentUser == null ? 0 : 1,
            'data': request.currentUser || [],
            'message': request.currentUser == null ? 'Unauthorized Access' : 'Authorized Access'
        }
        return response.status(401).send(data);
    }
    /********************************************************************************************************** */
    let images: any = [];
    try {
        const files = request.files as string | undefined;
        if(typeof files != 'undefined') {
            const filearray = JSON.parse(JSON.stringify(request.files));
            filearray.map((each: any) => {
                images.push(URL+'/'+each.originalname);
            })
        }

        data = {
            'status': 1,
            'image_url': images,
            'message': ''
        };
        return response.status(200).send(data);

    } catch(error) {
        data = {
            'status': 0,
            'image_url': '',
            'message': 'ERROR: Check the code - '+error
        };
        return response.status(500).send(data);
    }
});

export {router as updateFileRouter}