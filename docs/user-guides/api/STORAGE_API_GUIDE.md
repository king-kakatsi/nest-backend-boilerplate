# Storage API Guide

## Overview
The Storage module manages file uploads, retrievals, and deletions for the application. It provides a unified API that abstracts the underlying storage provider (AWS S3 or Cloudinary), making it easy to manage assets like user avatars or attachments.

## Use Cases
- Uploading user avatars during profile updates.
- Storing and retrieving application-specific assets.
- Managing document uploads for KYC or verification processes.

## Prerequisites
- Valid credentials for AWS (Access Key, Secret Key, Bucket Name) or Cloudinary (Cloud Name, API Key, API Secret).
- The `STORAGE_PROVIDER` environment variable configured appropriately.

## Usage Instructions

### Step 1: Uploading a File (Multipart)
**Endpoint**: `POST /api/v1/storage/upload`

**Request**:
```bash
# Headers
Content-Type: multipart/form-data
Authorization: Bearer <access_token>

# Body
file: [Binary Data]
folder: "avatars"
```

**Response**:
```json
{
  "url": "https://s3.amazonaws.com/your-bucket/avatars/unique-id.jpg",
  "key": "avatars/unique-id.jpg",
  "provider": "aws_s3"
}
```

**What happens**: The Multer interceptor parses the stream, the StorageService pipes it to the configured cloud provider, and a public URL is returned upon success.

---

### Step 2: Deleting a File
**Endpoint**: `DELETE /api/v1/storage/:key`

**Request**:
```bash
Authorization: Bearer <access_token>
```

**Response**:
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

## Service Interaction Diagram
```mermaid
flowchart TD
    Client[Client Browser] -->|Upload File| API[NestJS Storage Controller]
    API -->|Multipart Pipe| Service[StorageService]
    Service --> Strategy{Active Strategy}
    Strategy -->|S3| S3_SDK[AWS SDK v3]
    Strategy -->|Cloudinary| CL_SDK[Cloudinary SDK]
    S3_SDK --> AWS[AWS S3 Bucket]
    CL_SDK --> Cloudinary[Cloudinary Account]
```

## Common Issues
- **Payload Too Large**: Check the `multer` configuration if the upload exceeds the default limit (usually 5MB).
- **Access Denied**: Verify that the S3 Bucket Policy allows `PutObject` and `DeleteObject` permissions for the provided credentials.
