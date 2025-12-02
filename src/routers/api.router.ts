import { Router } from 'express';
import { authRouter } from './auth.router';
import { brandRouter } from './brand.router';
import { adRouter } from './ad.router';
import { managerRouter } from './manager.router';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/brands', brandRouter);
apiRouter.use('/ads', adRouter);
apiRouter.use('/manager', managerRouter);

export { apiRouter };
