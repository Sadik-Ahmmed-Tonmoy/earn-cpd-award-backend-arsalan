import { Request, Response } from "express";
import { ContactUsService } from "./contact.service";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";

const createContactUs = catchAsync(async(req: Request, res: Response) => {
    const result = await ContactUsService.createContactUs(req.body.emailToSend, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Message sent successfully",
        data: result,
    });
})

export const ContactUsController = {
    createContactUs,
};