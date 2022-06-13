const AWS = require('aws-sdk');
// AWS.config.loadFromPath('./config.example.json');
const s3 = new AWS.S3();

async function listPreviews(s3DistPath) {
  const params = {
    Bucket: 'vnda-liquid',
    Prefix: `${s3DistPath}previews/`,
    Delimiter: '/',
  };

  try {
    const response = await s3.listObjectsV2(params).promise();
    return response.CommonPrefixes?.map((commonPrefix) => {
      const objectPrefix = commonPrefix.Prefix?.split('/');
      return objectPrefix.at(2);
    });
  } catch (error) {
    console.log(error, error.stack);
  }
}

async function hasPreview(s3DistPath, previewName) {
  const previews = await listPreviews(s3DistPath);

  const previewIndex = previews.findIndex(
    (preview) => preview.toLowerCase() === previewName.toLowerCase()
  );

  return previewIndex > -1;
}

module.exports = { listPreviews, hasPreview };
