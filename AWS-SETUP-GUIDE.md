# AWS Setup Guide for Cline

This guide will help you give Cline full AWS access to control and set up AWS resources.

## ✅ Credentials Already Configured!

Your AWS credentials have been set up on your Mac:
- Access Key ID: `<YOUR_AWS_ACCESS_KEY_ID>`
- Configured in: `~/.aws/credentials`

## ⚠️ One Manual Step Required

The Cline user needs the **AdministratorAccess** policy attached. Since this requires existing admin privileges, you need to do this step manually:

1. **Sign in to AWS Console** as an admin user (or root account):
   - URL: https://195969197708.signin.aws.amazon.com/console
   - Username: Cline

2. Go to the [AWS IAM Console](https://console.aws.amazon.com/iam/)

3. Click **Users** in the left sidebar

4. Click on the **Cline** user

5. Go to the **Permissions** tab

6. Click **Add permissions** button

7. Select **Attach policies directly**

8. Search for and select **AdministratorAccess**

9. Click **Add permissions**

## Step 2: Generate Access Keys (Already Done ✓)

Your access keys have already been configured:
- Access Key ID: `<YOUR_AWS_ACCESS_KEY_ID>`
- Secret Access Key: `<YOUR_AWS_SECRET_ACCESS_KEY>`

## Step 3: Credentials Already Configured ✓

Your AWS CLI credentials are set up on your Mac:
- Location: `~/.aws/credentials`
- Region: `us-east-1`

## Step 4: Verify the Setup

After attaching the AdministratorAccess policy, test with:

```bash
aws sts get-caller-identity
```

You should see:
```json
{
    "UserId": "AIDAS3IFMU2GNRMFL2ZA4",
    "Account": "195969197708",
    "Arn": "arn:aws:iam::195969197708:user/Cline"
}
```

## Step 5: Verify Cline Has Full Access

```bash
# List all IAM users (requires admin access)
aws iam list-users

# List all S3 buckets
aws s3 ls

# List all EC2 instances
aws ec2 describe-instances
```

---

## ⚠️ Security Warnings

1. **AdministratorAccess gives full control** - This includes billing, creating/deleting resources, and accessing all data
2. **Never commit credentials** - The credentials file is at `~/.aws/` which is already git-ignored
3. **Consider using more restricted policies for production** - AdministratorAccess is fine for development but risky for production environments

## Alternative: Create New Admin User

If you can't attach policies to the existing Cline user, create a new admin user:

1. Go to [AWS IAM Console](https://console.aws.amazon.com/iam/)
2. Click **Users** → **Create user**
3. Name it `Cline-Admin`
4. Select **Attach policies directly** → **AdministratorAccess**
5. Create access keys for this new user
6. Update `~/.aws/credentials` with the new keys

---

## Need Help?

- AWS CLI Documentation: https://docs.aws.amazon.com/cli/
- IAM Documentation: https://docs.aws.amazon.com/iam/
