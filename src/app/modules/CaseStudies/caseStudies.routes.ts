import  express  from 'express';
import { CaseStudiesController } from './caseStudies.controller';
import auth from '../../middlewares/auth';
import { fileUploader } from '../../../helpars/fileUploader';
import { parseBody } from '../../middlewares/parseBody';


const router = express.Router();

router.post('/create',
    fileUploader.image,
    parseBody,
    auth(),
    CaseStudiesController.createCaseStudy);

router.patch('/update/:caseId',
    fileUploader.image,
    parseBody,
    auth(),
    CaseStudiesController.updateCaseStudy);

router.delete('/delete/:caseId',
    auth(),
    CaseStudiesController.deleteCaseStudy);

  router.get('/my-case-studies',
    auth(),
    CaseStudiesController.getAllMyCaseStudies);

  router.get('/all-case-studies',
    // auth(),
    CaseStudiesController.getAllCaseStudies);

    router.get('/find/:caseId', auth(), CaseStudiesController.getSingleCaseStudy);

export const CaseStudiesRoutes = router;