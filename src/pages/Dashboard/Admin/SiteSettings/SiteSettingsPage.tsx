
import { useEffect, useState } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import toast from "react-hot-toast";
import { useGetSiteSettingsQuery, useUpdateSiteSettingsMutation } from "../../../../redux/features/SiteSettings/siteSettingsApi";
import { setSiteSettings } from "../../../../redux/features/SiteSettings/siteSettingsSlice";
import { useAppDispatch } from "../../../../redux/hooks";
import { uploadImageToImgbb } from "../../../../utils/uploadImageToImgbb";



// Reusable image upload field
const ImageUploadField = ({
    name,
    label,
    inputId,
    fileTypes = "image/jpeg,image/png,image/gif,image/jpg,image/webp,image/svg+xml,image/x-icon",
    defaultUrl,
    description,
    previewSize = "h-24 w-24",
    previewRounded = "rounded-lg",
}: {
    name: string;
    label: string;
    inputId: string;
    fileTypes?: string;
    defaultUrl?: string;
    description?: string;
    previewSize?: string;
    previewRounded?: string;
}) => {
    const { setValue, watch } = useFormContext();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [fileName, setFileName] = useState("No file chosen");

    // Update preview when defaultUrl changes (for edit mode)
    useEffect(() => {
        if (defaultUrl) {
            setSelectedImage(defaultUrl);
            setFileName("Current image");
        }
    }, [defaultUrl]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result as string);
                setValue(name, file);
            };
            reader.readAsDataURL(file);
        }
    };

    const value = watch(name);

    return (
        <div className="w-full space-y-2">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
                {label}
            </label>
            <div className="flex items-center gap-4">
                <div className={`${previewSize} ${previewRounded} overflow-hidden border border-gray-300 shadow-sm bg-white flex items-center justify-center p-2`}>
                    <img
                        src={selectedImage || defaultUrl || ""}
                        alt={`${label} Preview`}
                        className="object-contain w-full h-full"
                    />
                </div>
                <div className="flex-1 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            className="bg-gray-800 text-white rounded-lg px-4 py-2 hover:bg-gray-700 transition"
                            onClick={() => document.getElementById(inputId)?.click()}
                        >
                            Choose File
                        </button>
                        <span className="text-sm text-gray-600 truncate max-w-[200px]">{fileName}</span>
                    </div>
                    <input
                        id={inputId}
                        type="file"
                        accept={fileTypes}
                        className="hidden"
                        onChange={handleImageChange}
                    />
                    {description && <p className="text-xs text-gray-400">{description}</p>}
                </div>
            </div>
        </div>
    );
};

const SiteSettingsPage = () => {
    const dispatch = useAppDispatch();
    const { data, isLoading } = useGetSiteSettingsQuery(undefined);
    const [updateSiteSettings, { isLoading: isUpdating }] = useUpdateSiteSettingsMutation();
    const existingSetting = data?.data;

    const methods = useForm({
        defaultValues: {
            sitename: existingSetting?.sitename || "",
            logo: null,
            favicon: null,
        },
    });

    useEffect(() => {
        if (existingSetting) {
            methods.reset({
                sitename: existingSetting.sitename || "",
                logo: null,
                favicon: null,
            });
        }
    }, [existingSetting]);

    const onSubmit = async (formData: any) => {
        let logoUrl = existingSetting?.logo || "";
        let faviconUrl = existingSetting?.favicon || "";

        if (formData.logo && formData.logo instanceof File) {
            logoUrl = await uploadImageToImgbb(formData.logo);
        }
        if (formData.favicon && formData.favicon instanceof File) {
            faviconUrl = await uploadImageToImgbb(formData.favicon);
        }

        const payload = {
            sitename: formData.sitename,
            logo: logoUrl,
            favicon: faviconUrl,
        };

        try {
            const res = await updateSiteSettings(payload).unwrap();
            if (res?.success) {
                dispatch(setSiteSettings(res.data));
                toast.success("Site settings updated successfully!");
            } else {
                toast.error(res?.message || "Failed to update site settings.");
            }
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to update site settings.");
        }
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto mt-10 bg-gray-50 p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-8">Update Site Settings</h2>
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
                    <div className="mb-6">
                        <label className="block font-medium mb-2">Website Name</label>
                        <input
                            {...methods.register("sitename", { required: "Website name is required" })}
                            className="w-full border border-gray-300 rounded px-4 py-2"
                            placeholder="Enter website name"
                        />
                        {methods.formState.errors.sitename && (
                            <span className="text-red-500 text-xs">{methods.formState.errors.sitename.message as string}</span>
                        )}
                    </div>
                    <div className="mb-6">
                        <ImageUploadField
                            name="logo"
                            label="Upload Logo"
                            inputId="logo-upload"
                            defaultUrl={existingSetting?.logo}
                            description="Supported formats: JPEG, PNG, GIF, SVG. Recommended size: 200x200px"
                            previewSize="h-24 w-24"
                            previewRounded="rounded-lg"
                        />
                    </div>
                    <div className="mb-6">
                        <ImageUploadField
                            name="favicon"
                            label="Upload Favicon"
                            inputId="favicon-upload"
                            defaultUrl={existingSetting?.favicon}
                            fileTypes="image/png,image/x-icon,image/ico,image/svg+xml"
                            description="Supported formats: PNG, ICO, SVG. Recommended size: 32x32px or 16x16px"
                            previewSize="h-16 w-16"
                            previewRounded="rounded-md"
                        />
                    </div>
                    <div className="flex justify-end gap-4 mt-10">
                        <button
                            type="button"
                            className="flex items-center gap-2 bg-gray-400 text-white px-8 py-2 rounded-full font-semibold hover:bg-gray-500 transition"
                            onClick={() => methods.reset()}
                            disabled={isUpdating}
                        >
                            Reset
                        </button>
                        <button
                            type="submit"
                            className="flex items-center gap-2 bg-green-900 text-white px-8 py-2 rounded-full font-semibold hover:bg-green-800 transition"
                            disabled={isUpdating}
                        >
                            Save
                        </button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default SiteSettingsPage;