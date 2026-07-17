import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve("./temp");

if (!fs.existsSync(uploadDir)) {

    fs.mkdirSync(uploadDir, {

        recursive: true

    });

}

const storage = multer.diskStorage({

    destination(req,file,cb){

        cb(null,uploadDir);

    },

    filename(req,file,cb){

        cb(

            null,

            `${Date.now()}-${file.originalname}`

        );

    }

});

const SPREADSHEET_MIMES = [
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
];

const fileFilter=(req,file,cb)=>{

    const name = (file.originalname || "").toLowerCase();

    const isSpreadsheet =
        SPREADSHEET_MIMES.includes(file.mimetype) ||
        name.endsWith(".csv") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".xls");

    if(

        file.mimetype==="application/pdf" ||

        file.mimetype.startsWith("image/") ||

        isSpreadsheet

    ){

        cb(null,true);

    }

    else{

        cb(

            new Error(

                "Only PDF, image, and CSV/Excel files are allowed."

            )

        );

    }

};

export default multer({

    storage,

    fileFilter,

    limits:{

        fileSize:20*1024*1024

    }

});