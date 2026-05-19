import { Router } from "express";
import blogController from "../controllers/blog.controller.js";

const router = Router()

const routes = {
    CREATE_BLOG: '/blog',
    GET_BLOG: '/blog',
    GET_BLOG_BY_ID : '/blog/:id',
    UPDATE_BLOG: '/blog/:id',
    DELETE_BLOG: '/blog/:id'
}

router.post(routes.CREATE_BLOG, blogController.createBlog)
router.get(routes.GET_BLOG, blogController.getBlog)
router.get(routes.GET_BLOG_BY_ID, blogController.getBlogByID)
router.put(routes.UPDATE_BLOG, blogController.updateBlog)
router.delete(routes.DELETE_BLOG, blogController.deleteBlog)

export default router