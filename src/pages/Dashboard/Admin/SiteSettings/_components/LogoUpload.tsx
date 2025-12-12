

import { UploadOutlined } from "@ant-design/icons";
import { Button, Upload } from "antd";
import React, { useEffect, useState } from "react";
import { useController, useFormContext } from "react-hook-form";

interface LogoUploadProps {
    name: string;
    label?: string;
}


const LogoUpload: React.FC<LogoUploadProps> = ({ name, label }) => {
    const { control } = useFormContext();
    const {
        field: { value, onChange },
        fieldState: { error },
    } = useController({ name, control });
    const [fileName, setFileName] = useState<string>("");
    const [preview, setPreview] = useState<string>("");
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        // If value is a string (base64 or url), show as preview
        if (typeof value === "string" && value) {
            setPreview(value);
            // If it's a URL, try to extract a filename (optional, fallback to empty)
            if (value.startsWith("data:")) {
                setFileName("");
            } else {
                try {
                    const urlParts = value.split("/");
                    setFileName(urlParts[urlParts.length - 1]);
                } catch {
                    setFileName("");
                }
            }
        } else if (!value) {
            setPreview("");
            setFileName("");
        }
    }, [value]);

    const handleChange = async (info: any) => {
        const file = info.file.originFileObj;
        if (file) {
            setFileName(file.name);
            setUploading(true);
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    // Get base64 string without the data:image/...;base64, prefix
                    const base64 = (e.target?.result as string).split(',')[1];
                    const formData = new FormData();
                    formData.append('image', base64);
                    const apiKey = 'a5fac2a6ff064bf3f80d0506b3344941';
                    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
                        method: 'POST',
                        body: formData,
                    });
                    const data = await res.json();
                    if (data.success) {
                        onChange(data.data.url);
                        setPreview(data.data.url);
                    } else {
                        // Optionally show error
                        setPreview("");
                    }
                } catch (err) {
                    // Optionally show error
                    setPreview("");
                } finally {
                    setUploading(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="mb-4">
            {label && <label className="block mb-1 font-medium">{label}</label>}
            <Upload
                showUploadList={false}
                beforeUpload={() => false}
                onChange={handleChange}
                accept="image/*"
            >
                <Button icon={<UploadOutlined />} loading={uploading} disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload'}
                </Button>
            </Upload>
            {(fileName || preview) && (
                <div className="mt-2 flex flex-col items-start">
                    {fileName && <div className="text-xs text-gray-500 mb-1">{fileName}</div>}
                    {preview && <img src={preview} alt="preview" className="h-12 rounded border" />}
                </div>
            )}
            {error && <small className="text-red-500">{error.message}</small>}
        </div>
    );
};

export default LogoUpload;
