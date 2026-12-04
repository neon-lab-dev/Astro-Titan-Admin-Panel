/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import Modal from "../../reusable/Modal/Modal";
import Loader from "../../shared/Loader/Loader";
import TextInput from "../../reusable/TextInput/TextInput";
import SelectDropdown from "../../reusable/SelectDropdown/SelectDropdown";
import Textarea from "../../reusable/TextArea/TextArea";
import FileUploadInput from "../../reusable/FileUploadInput/FileUploadInput";
import RichTextEditor from "../../reusable/RichTextEditor/RichTextEditor";
import Button from "../../reusable/Button/Button";
import toast from "react-hot-toast";
import {
  useAddPujaMutation,
  useGetSinglePujaByIdQuery,
  useUpdatePujaMutation,
} from "../../../redux/Features/Puja/pujaApi";
import { INTENTS } from "../../ProductsPage/AddOrEditProduct/AddOrEditProduct";

type TFormData = {
  name: string;
  category: string;
  intent: string;
  description: string;
  basePrice: string;
  discountedPrice?: string;
  targetAudience: string;
  howThisPujaPerformed: string;
  files: File[];
};

type TAddOrEditPujaProps = {
  isAddOrEditPujaModalOpen: boolean;
  setIsAddOrEditPujaModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  pujaId?: string;
  categories: any[];
};

const AddOrEditPuja: React.FC<TAddOrEditPujaProps> = ({
  isAddOrEditPujaModalOpen,
  setIsAddOrEditPujaModalOpen,
  modalType,
  setModalType,
  pujaId,
  categories,
}) => {
  const { data, isLoading: isSinglePujaLoading } = useGetSinglePujaByIdQuery(
    pujaId,
    { skip: !pujaId },
  );
  const [addPuja, { isLoading: isAdding }] = useAddPujaMutation();
  const [updatePuja, { isLoading: isUpdating }] = useUpdatePujaMutation();

  // Existing images from server (edit mode), and images the user removed
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<TFormData>({
    defaultValues: {
      name: "",
      category: "",
      intent: "",
      description: "",
      basePrice: "",
      discountedPrice: "",
      targetAudience: "",
      howThisPujaPerformed: "",
      files: [],
    },
  });

  useEffect(() => {
    const singlePujaData = data?.data || {};
    if (modalType === "edit" && singlePujaData && pujaId) {
      setValue("name", singlePujaData?.name || "");
      setValue("category", singlePujaData?.category || "");
      setValue("intent", singlePujaData?.intent || "");
      setValue("description", singlePujaData?.description || "");
      setValue("basePrice", singlePujaData?.basePrice?.toString() || "");
      setValue(
        "discountedPrice",
        singlePujaData?.discountedPrice?.toString() || "",
      );
      setValue("targetAudience", singlePujaData?.targetAudience || "");
      setValue(
        "howThisPujaPerformed",
        singlePujaData?.howThisPujaPerformed || "",
      );
      const imgs: string[] = singlePujaData?.images || singlePujaData?.files || [];
      setExistingImages(imgs);
      setRemovedImages([]);
    } else {
      reset();
      setExistingImages([]);
      setRemovedImages([]);
    }
  }, [modalType, data, reset, setValue, pujaId]);

  const handleExistingImageRemove = (index: number) => {
    const removed = existingImages[index];
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
    if (removed) setRemovedImages((prev) => [...prev, removed]);
  };

  const handleSubmitPuja = async (formData: TFormData) => {
    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("category", formData.category);
      payload.append("intent", formData.intent);
      payload.append("description", formData.description);
      payload.append("basePrice", formData.basePrice.toString());
      if (formData.discountedPrice) {
        payload.append("discountedPrice", formData.discountedPrice.toString());
      }
      payload.append("targetAudience", formData.targetAudience);
      // Rich text — HTML string, sanitize on the backend
      payload.append("howThisPujaPerformed", formData.howThisPujaPerformed);

      // Append newly selected files
      if (formData.files && formData.files.length > 0) {
        formData.files.forEach((file) => {
          payload.append("files", file);
        });
      }

      // Tell the backend which saved images to remove (adjust key to your API)
      if (modalType === "edit" && removedImages.length > 0) {
        payload.append("removedImages", JSON.stringify(removedImages));
      }

      if (modalType === "add") {
        await addPuja(payload).unwrap();
        toast.success("Puja added successfully");
      } else {
        await updatePuja({ id: pujaId, data: payload }).unwrap();
        toast.success("Puja updated successfully");
      }

      setIsAddOrEditPujaModalOpen(false);
      reset();
      setExistingImages([]);
      setRemovedImages([]);
    } catch (error: any) {
      console.error("Error submitting puja:", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  };

  const pujaCategories = categories?.map((category) => ({
    label: category.category || category.name || category,
    value: category.category || category.name || category,
  }));

  return (
    <Modal
      isModalOpen={isAddOrEditPujaModalOpen}
      setIsModalOpen={setIsAddOrEditPujaModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} Puja`}
      width="w-[90%] sm:w-[60%] lg:w-[50%] xl:w-[50%]"
    >
      <div className="relative">
        {isSinglePujaLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
            <Loader size="lg" />
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleSubmitPuja)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          <div className="flex flex-col gap-6">
            <TextInput
              label="Puja Name"
              placeholder="Enter puja name"
              error={errors.name}
              {...register("name", { required: "Puja name is required" })}
            />

            <SelectDropdown
              label="Category"
              options={pujaCategories || []}
              error={errors.category}
              {...register("category", { required: "Category is required" })}
            />

            <SelectDropdown
              label="Intent"
              options={INTENTS}
              error={errors.intent}
              {...register("intent", { required: "Intent is required" })}
            />

            <Textarea
              label="Description"
              placeholder="Enter puja description"
              rows={3}
              error={errors.description}
              {...register("description", {
                required: "Description is required",
              })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Base Price"
                type="number"
                placeholder="Enter base price"
                error={errors.basePrice}
                {...register("basePrice", {
                  required: "Base price is required",
                  validate: (v) =>
                    parseFloat(v) > 0 || "Price must be greater than 0",
                })}
              />

              <TextInput
                label="Discounted Price"
                type="number"
                placeholder="Enter discounted price"
                error={errors.discountedPrice}
                {...register("discountedPrice", {
                  validate: (v) => {
                    if (v && parseFloat(v) < 0)
                      return "Discounted price must be greater than 0";
                    return true;
                  },
                })}
              />
            </div>

            <Textarea
              label="Target Audience"
              placeholder="Who is this puja for? (e.g., Students, Professionals, Business Owners, Families)"
              rows={2}
              error={errors.targetAudience}
              {...register("targetAudience", {
                required: "Target audience is required",
              })}
            />

            {/* Rich Text Editor */}
            <Controller
              control={control}
              name="howThisPujaPerformed"
              rules={{
                required: "Puja performance details are required",
                validate: (value) =>
                  value?.replace(/<[^>]*>/g, "").trim().length > 0 ||
                  "Puja performance details are required",
              }}
              render={({ field }) => (
                <RichTextEditor
                  label="How This Puja is Performed"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.howThisPujaPerformed}
                  placeholder="Explain how this puja is performed, rituals involved, duration, etc."
                />
              )}
            />

            {/* File upload with previews + cross (existing + new) */}
            <Controller
              control={control}
              name="files"
              rules={{
                validate: (files) => {
                  if (modalType === "add") {
                    if (!files || files.length === 0)
                      return "At least one puja image is required";
                  }
                  // In edit mode, ensure at least one image exists overall
                  if (
                    modalType === "edit" &&
                    (!files || files.length === 0) &&
                    existingImages.length === 0
                  ) {
                    return "At least one puja image is required";
                  }
                  if (files) {
                    const oversized = files.find(
                      (f) => f.size > 5 * 1024 * 1024,
                    );
                    if (oversized)
                      return `"${oversized.name}" exceeds 5MB size limit`;
                    const wrongType = files.find(
                      (f) => !f.type.startsWith("image/"),
                    );
                    if (wrongType) return "Please upload only image files";
                  }
                  return true;
                },
              }}
              render={({ field }) => (
                <FileUploadInput
                  label="Puja Images"
                  name="files"
                  placeholder="Upload puja images"
                  helpText="You can upload multiple images (Max 5MB each)."
                  accept="image/*"
                  multiple
                  maxFiles={5}
                  maxSize={5}
                  value={field.value || []}
                  onChange={field.onChange}
                  existingImages={existingImages}
                  onExistingImageRemove={handleExistingImageRemove}
                />
              )}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              label="Cancel"
              type="button"
              variant="secondary"
              className="py-1.75 w-full md:w-fit"
              onClick={() => {
                setIsAddOrEditPujaModalOpen(false);
                setModalType("add");
                reset();
                setExistingImages([]);
                setRemovedImages([]);
              }}
            />
            <Button
              type="submit"
              label={modalType === "add" ? "Add Puja" : "Update Puja"}
              variant="primary"
              className="py-1.75 w-full md:w-fit"
              isLoading={isAdding || isUpdating}
              isDisabled={isAdding || isUpdating}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AddOrEditPuja;