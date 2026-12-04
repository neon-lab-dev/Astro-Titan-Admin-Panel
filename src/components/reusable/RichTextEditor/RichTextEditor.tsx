/* eslint-disable @typescript-eslint/no-explicit-any */
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

type TRichTextEditorProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: any;
  placeholder?: string;
};

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    ["link"],
    ["clean"],
  ],
};

const formats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "bullet",
  "blockquote",
  "code-block",
  "link",
];

const RichTextEditor: React.FC<TRichTextEditorProps> = ({
  label,
  value,
  onChange,
  error,
  placeholder,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <ReactQuill
        theme="snow"
        value={value || ""}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="bg-white rounded-md"
      />
      {error && <p className="text-xs text-red-500">{error.message}</p>}
    </div>
  );
};

export default RichTextEditor;