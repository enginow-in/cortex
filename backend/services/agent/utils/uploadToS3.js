import { PutObjectCommand }
from "@aws-sdk/client-s3";

import { s3 }
from "./s3.js";

export const uploadToS3 =
async (
  body,
  fileName,
  contentType
) => {

  await s3.send(
    new PutObjectCommand({
      Bucket:
        process.env.AWS_BUCKET_NAME,

      Key:
        fileName,

      Body:
        body,

      ContentType:
        contentType
    })
  );

  return fileName;
};