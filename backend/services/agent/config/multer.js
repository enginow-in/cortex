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

const fileFilter=(req,file,cb)=>{

    if(

        file.mimetype==="application/pdf" ||
        file.mimetype === "text/csv" ||
        file.mimetype === "application/csv" ||
        file.mimetype === "application/vnd.ms-excel" ||

        file.mimetype.startsWith("image/")

    ){

        cb(null,true);

    }

    else{

        cb(

            new Error(

                "Only PDF and Images are allowed."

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
