/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { forwardRef, useEffect, useRef, useState } from "react";
import { Upload, X, File as FileIcon, Image as ImageIcon, FileText } from "lucide-react";
import type { FieldError, FieldErrorsImpl, Merge } from "react-hook-form";
import { twMerge } from "tailwind-merge";

interface ExistingImage {
  url: string;
  // optional id if your backend gives one
  id?: string | number;
}

interface FileUploadInputProps {
  label?: string;
  name: string;
  placeholder?: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>>;
  /** Controlled value (files to be uploaded) */
  value?: File[];
  /** Fires whenever the file list changes (add OR remove) */
  onChange?: (files: File[]) => void;
  /** Existing images from server (edit mode) */
  existingImages?: ExistingImage[] | string[];
  /** Fires when an existing image is removed */
  onExistingImageRemove?: (index: number) => void;
  isDisabled?: boolean;
  isRequired?: boolean;
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // MB
  maxFiles?: number;
  helpText?: string;
  variant?: "default" | "compact" | "avatar";
}

const FileUploadInput = forwardRef<HTMLInputElement, FileUploadInputProps>(
  (
    {
      label,
      name,
      placeholder = "Choose files or drag and drop",
      error,
      value,
      onChange,
      existingImages = [],
      onExistingImageRemove,
      isDisabled = false,
      isRequired = true,
      accept = "image/*,.pdf,.doc,.docx",
      multiple = false,
      maxSize = 5,
      maxFiles = 5,
      helpText,
      variant = "default",
      ...rest
    },
    ref,
  ) => {
    const [internalFiles, setInternalFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // If controlled (value provided), use it; else use internal state
    const files = value ?? internalFiles;

    const normalizedExisting: ExistingImage[] = existingImages.map((img) =>
      typeof img === "string" ? { url: img } : img,
    );

    // Rebuild previews whenever `files` changes
    useEffect(() => {
      const urls = files.map((file) =>
        file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
      );
      setPreviews(urls);
      return () => {
        urls.forEach((u) => u && URL.revokeObjectURL(u));
      };
    }, [files]);

    const commitFiles = (next: File[]) => {
      if (value === undefined) setInternalFiles(next);
      onChange?.(next);
    };

    const validateIncoming = (incoming: File[]) => {
      const valid: File[] = [];
      for (const file of incoming) {
        if (file.size / (1024 * 1024) > maxSize) {
          alert(`File "${file.name}" exceeds ${maxSize}MB size limit`);
          continue;
        }
        valid.push(file);
      }
      return valid;
    };

    const addFiles = (incoming: File[]) => {
      const valid = validateIncoming(incoming);
      if (!multiple) {
        commitFiles(valid.slice(0, 1));
        return;
      }
      const merged = [...files, ...valid];
      if (merged.length > maxFiles) {
        alert(`You can only upload up to ${maxFiles} files`);
        commitFiles(merged.slice(0, maxFiles));
      } else {
        commitFiles(merged);
      }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      addFiles(Array.from(e.target.files || []));
      // reset so the same file can be picked again after removal
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleRemoveFile = (index: number) => {
      commitFiles(files.filter((_, i) => i !== index));
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      if (!isDisabled) setIsDragging(true);
    };
    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
    };
    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (isDisabled) return;
      addFiles(Array.from(e.dataTransfer.files));
    };

    const getFileIcon = (file: File) => {
      if (file.type.startsWith("image/")) return ImageIcon;
      if (file.type === "application/pdf") return FileText;
      return FileIcon;
    };

    const getVariantStyles = () => {
      switch (variant) {
        case "compact":
          return "p-3";
        case "avatar":
          return "w-32 h-32 rounded-full p-0";
        default:
          return "p-6";
      }
    };

    const totalCount = files.length + normalizedExisting.length;

    return (
      <div className="flex flex-col gap-2 font-Nunito w-full">
        {label && (
          <label
            htmlFor={name}
            className="flex flex-row items-center w-full justify-between text-neutral-65"
          >
            <span className="text-neutral-20 leading-[18px] text-[15px] font-medium tracking-[-0.16]">
              {label} <span className="text-primary-10">{isRequired ? "*" : ""}</span>
            </span>
          </label>
        )}

        {/* Upload area */}
        <div
          className={twMerge(
            "relative border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer",
            isDragging
              ? "border-primary-10 bg-primary-10/5"
              : "border-gray-300 hover:border-primary-10/50",
            isDisabled && "opacity-50 cursor-not-allowed bg-neutral-50/20",
            error ? "border-red-500" : "",
            getVariantStyles(),
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isDisabled && fileInputRef.current?.click()}
        >
          <input
            type="file"
            name={name}
            id={name}
            ref={(e) => {
              fileInputRef.current = e;
              if (typeof ref === "function") ref(e);
              else if (ref) (ref as any).current = e;
            }}
            accept={accept}
            multiple={multiple}
            disabled={isDisabled}
            onChange={handleFileChange}
            className="hidden"
            {...rest}
          />

          {variant === "avatar" ? (
            <div className="w-full h-full rounded-full overflow-hidden">
              {previews[0] ? (
                <img src={previews[0]} alt="Avatar preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-neutral-50 flex items-center justify-center">
                  <Upload size={24} className="text-neutral-45" />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center">
              <Upload
                size={variant === "compact" ? 20 : 32}
                className="text-neutral-45 mb-2"
              />
              <p
                className={twMerge(
                  "text-neutral-45 font-Roboto",
                  variant === "compact" ? "text-xs" : "text-sm",
                )}
              >
                {placeholder}
              </p>
              {helpText && (
                <p className="text-xs text-neutral-45 mt-1 font-Roboto">
                  {helpText}
                </p>
              )}
              <p className="text-xs text-neutral-45 mt-2 font-Roboto">
                {multiple ? `Up to ${maxFiles} files, ` : ""}Max size: {maxSize} MB
              </p>
            </div>
          )}
        </div>

        {/* Previews grid (both existing + new) */}
        {(normalizedExisting.length > 0 || files.length > 0) && variant !== "avatar" && (
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {/* Existing images from server */}
            {normalizedExisting.map((img, index) => (
              <div
                key={`existing-${img.id ?? img.url}-${index}`}
                className="relative group aspect-square rounded-lg overflow-hidden border border-neutral-50 bg-white"
              >
                <img
                  src={img.url}
                  alt={`existing-${index}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExistingImageRemove?.(index);
                  }}
                  className="absolute top-1 right-1 p-1 bg-white/90 hover:bg-red-500 hover:text-white text-red-500 rounded-full shadow transition-colors"
                  aria-label="Remove image"
                >
                  <X size={14} />
                </button>
                <span className="absolute bottom-1 left-1 text-[10px] font-medium bg-black/60 text-white px-1.5 py-0.5 rounded">
                  Saved
                </span>
              </div>
            ))}

            {/* Newly selected files */}
            {files.map((file, index) => {
              const FileIconComp = getFileIcon(file);
              return (
                <div
                  key={`${file.name}-${file.size}-${index}`}
                  className="relative group aspect-square rounded-lg overflow-hidden border border-neutral-50 bg-white"
                >
                  {previews[index] ? (
                    <img
                      src={previews[index]}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                      <FileIconComp size={20} className="text-primary-10 mb-1" />
                      <p className="text-[10px] text-neutral-45 truncate w-full font-Roboto">
                        {file.name}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFile(index);
                    }}
                    className="absolute top-1 right-1 p-1 bg-white/90 hover:bg-red-500 hover:text-white text-red-500 rounded-full shadow transition-colors"
                    aria-label="Remove file"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {multiple && totalCount > 0 && (
          <p className="text-xs text-neutral-45 font-Roboto">
            {totalCount} / {maxFiles} selected
          </p>
        )}

        {error?.message && (
          <span className="text-red-500 text-sm mt-1">{String(error.message)}</span>
        )}
      </div>
    );
  },
);

FileUploadInput.displayName = "FileUploadInput";

export default FileUploadInput;