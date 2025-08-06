import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";
import type { GridProps } from "@mui/material";
import {
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Select as MUISelect,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Grid,
  Paper,
} from "@mui/material";
import {
  Delete,
  ArrowUpward,
  ArrowDownward,
  Save as SaveIcon,
  Title as TitleIcon,
  TextFields as TextFieldsIcon,
  Image as ImageIcon,
  Input as InputIcon,
  Link as LinkIcon,
  DesktopMac as DesktopMacIcon,
  Smartphone as SmartphoneIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from "@mui/icons-material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import interact from "interactjs";

// MUI Theme to match Tailwind colors and styles
const theme = createTheme({
  palette: {
    primary: { main: "#6B21A8" },
    secondary: { main: "#FACC15" },
    background: { default: "#F3F4F6", paper: "#FFFFFF" },
    text: { primary: "#1F2937", secondary: "#6B7280" },
  },
  typography: {
    fontFamily: "Roboto, Arial, sans-serif",
    h6: { fontWeight: 600 },
    body1: { fontSize: "0.875rem" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "25px",
          textTransform: "none",
          padding: "8px 16px",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
          },
        },
      },
    },
  },
});

// Custom styles for react-select to match MUI
const customSelectStyles = {
  control: (provided: any) => ({
    ...provided,
    borderRadius: "8px",
    borderColor: "#D1D5DB",
    "&:hover": { borderColor: "#3B82F6" },
  }),
  menu: (provided: any) => ({
    ...provided,
    borderRadius: "8px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  }),
};

interface ElementStyle {
  color?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  backgroundColor?: string;
  width?: string;
  padding?: string;
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  border?: string;
  borderRadius?: string;
  cursor?: string;
  textAlign?: "left" | "center" | "right";
  textDecoration?: string;
  top?: string;
  left?: string;
  position?: string;
}

interface BaseElement {
  id: string;
  type: string;
  style: ElementStyle;
}

interface HeadingElement extends BaseElement {
  type: "heading";
  content: string;
}

interface TextElement extends BaseElement {
  type: "text";
  content: string;
}

interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  alt: string;
}

interface InputElement extends BaseElement {
  type: "input";
  placeholder: string;
}

interface ButtonElement extends BaseElement {
  type: "button";
  content: string;
}

interface LinkElement extends BaseElement {
  type: "link";
  content: string;
}

type Element =
  | HeadingElement
  | TextElement
  | ImageElement
  | InputElement
  | ButtonElement
  | LinkElement;

interface TemplateBuilderProps {
  template?: {
    templateName?: string;
    category?: string;
    subCategory?: string;
    description?: string;
    status?: string;
    mainColor?: string;
    mainFont?: string;
    secondaryFont?: string;
    goal?: string[];
    industry?: string[];
    elements?: Element[];
    previewImage?: string;
    teaserImage?: string;
  };
  onSave?: (template: any) => void;
}

const FreehandCanvas: React.FC<TemplateBuilderProps> = ({
  template,
  onSave,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mainColor, setMainColor] = useState<string>("#6B21A8");
  const [mainFont, setMainFont] = useState<string>("Arial");
  const [secondaryFont, setSecondaryFont] = useState<string>("Sans-serif");
  const [status, setStatus] = useState<string>("draft");
  const [templateName, setTemplateName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [subCategory, setSubCategory] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedTeaserImage, setSelectedTeaserImage] = useState<File | null>(
    null
  );
  const [teaserPreviewUrl, setTeaserPreviewUrl] = useState<string | null>(null);
  const [showDraftConfirmation, setShowDraftConfirmation] =
    useState<boolean>(false);
  const [pendingSaveStatus, setPendingSaveStatus] = useState<string>("draft");
  const [selectedGoals, setSelectedGoals] = useState<
    { value: string; label: string }[]
  >([]);
  const [selectedIndustries, setSelectedIndustries] = useState<
    { value: string; label: string }[]
  >([]);
  const [campaignType, setCampaignType] = useState<
    { value: string; label: string }[]
  >([]);
  const [campaignActions, setCampaignActions] = useState<
    { value: string; label: string; campaignTypeName: string }[]
  >([]);
  const [filteredActions, setFilteredActions] = useState<
    { value: string; label: string }[]
  >([]);
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);
  const [centerMaximized, setCenterMaximized] = useState<boolean>(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  const goals = [
    { display: "Stop cart abandonment", value: "stop-cart-abandonment" },
    { display: "Grow average order value", value: "grow-average-order-value" },
    { display: "Collect feedback", value: "collect-feedback" },
    { display: "Guide your visitors", value: "guide-your-visitors" },
    { display: "Boost conversions", value: "boost-conversions" },
    { display: "Increase sales", value: "increase-sales" },
  ];

  const industries = [
    { display: "E-commerce", value: "ecommerce" },
    { display: "Healthcare", value: "healthcare" },
    { display: "Education", value: "education" },
    { display: "Real Estate", value: "real-estate" },
    { display: "Finance", value: "finance" },
    { display: "Travel & Hospitality", value: "travel-hospitality" },
    { display: "Fitness & Wellness", value: "fitness-wellness" },
    { display: "Food & Beverage", value: "food-beverage" },
    { display: "Marketing & Advertising", value: "marketing-advertising" },
  ];

  const [elements, setElements] = useState<Element[]>([]);

  const fontSizeOptions = [
    { label: "Extra Small", value: "12px" },
    { label: "Small", value: "14px" },
    { label: "Base", value: "16px" },
    { label: "Large", value: "18px" },
    { label: "Extra Large", value: "20px" },
    { label: "2XL", value: "24px" },
    { label: "3XL", value: "28px" },
    { label: "4XL", value: "32px" },
  ];

  const fontFamilyOptions = [
    { label: "Arial", value: "Arial" },
    { label: "Helvetica", value: "Helvetica" },
    { label: "Times New Roman", value: "Times New Roman" },
    { label: "Georgia", value: "Georgia" },
    { label: "Verdana", value: "Verdana" },
    { label: "Poppins", value: "Poppins" },
  ];

  const fontWeightOptions = [
    { label: "Normal", value: "normal" },
    { label: "Medium", value: "500" },
    { label: "Semi Bold", value: "600" },
    { label: "Bold", value: "bold" },
    { label: "Extra Bold", value: "800" },
  ];

  // Ye useEffect tab chalta hai jab elements state update hoti hai.
  // Shivam -- Code
  useEffect(() => {
    if (!canvasRef.current) return;

    console.log(
      "Initializing interact.js for elements:",
      elements.map((el) => el.id)
    );

    // yha pe element draggable hai :- jinke pas draggable name ki class hai
    interact(".draggable").draggable({
      inertia: true,
      modifiers: [
        interact.modifiers.restrictRect({
          restriction: canvasRef.current,
          endOnly: true,
        }),
      ],
      autoScroll: { speed: 10 },
      manualStart: false,
      maxPerElement: Infinity,
      listeners: {
        start(event: Interact.DragEvent) {
          const target = event.target as HTMLElement;
          console.log(
            "Drag started for element:",
            target.getAttribute("data-id")
          );
          target.style.opacity = "0.8";
          target.style.boxShadow = "0 6px 12px rgba(0,0,0,0.3)";
          target.style.transform += " scale(1.05)";
          target.style.zIndex = "1000";
          target.style.transition = "none";
        },
        move(event: Interact.DragEvent) {
          const target = event.target as HTMLElement;
          const x =
            (parseFloat(target.getAttribute("data-x")!) || 0) + event.dx;
          const y =
            (parseFloat(target.getAttribute("data-y")!) || 0) + event.dy;

          target.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
          target.setAttribute("data-x", x.toString());
          target.setAttribute("data-y", y.toString());
        },
        end(event: Interact.DragEvent) {
          const target = event.target as HTMLElement;
          console.log(
            "Drag ended for element:",
            target.getAttribute("data-id")
          );
          target.style.opacity = "1";
          target.style.boxShadow = "none";
          target.style.transform = "";
          target.style.zIndex = "1";
          target.style.transition = "all 0.2s ease-out";
          target.setAttribute("data-x", "0");
          target.setAttribute("data-y", "0");
        },
      },
    });

    // yha pe elements ko reordering krte hai
    interact(".draggable").dropzone({
      accept: ".draggable",
      overlap: 0.5,
      ondragenter(event: Interact.DragEvent) {
        const dropzone = event.target as HTMLElement;
        dropzone.style.border = "2px dashed #3B82F6";
        dropzone.style.transition = "border 0.2s ease";
      },
      ondragleave(event: Interact.DragEvent) {
        const dropzone = event.target as HTMLElement;
        dropzone.style.border =
          selectedId === dropzone.getAttribute("data-id")
            ? "2px solid #6B21A8"
            : "none";
        dropzone.style.transition = "border 0.2s ease";
      },
      ondrop(event: Interact.DragEvent) {
        const dropzone = event.target as HTMLElement;
        dropzone.style.border =
          selectedId === dropzone.getAttribute("data-id")
            ? "2px solid #6B21A8"
            : "none";
        dropzone.style.transition = "border 0.2s ease";

        const draggedId = event.relatedTarget?.getAttribute("data-id");
        const dropzoneId = event.target.getAttribute("data-id");

        if (draggedId && dropzoneId && draggedId !== dropzoneId) {
          console.log(`Reordering: ${draggedId} dropped on ${dropzoneId}`);
          setElements((prev) => {
            const newElements = [...prev];
            const draggedIndex = newElements.findIndex(
              (el) => el.id === draggedId
            );
            const dropIndex = newElements.findIndex(
              (el) => el.id === dropzoneId
            );

            if (draggedIndex !== -1 && dropIndex !== -1) {
              const [draggedElement] = newElements.splice(draggedIndex, 1);
              newElements.splice(dropIndex, 0, draggedElement);
            }

            return newElements;
          });
        }
      },
    });

    return () => {
      console.log("Cleaning up interact.js bindings");
      interact(".draggable").unset();
    };
  }, [elements]);

  useEffect(() => {
    if (category) {
      const filtered = campaignActions.filter(
        (action) => action.campaignTypeName === category
      );
      setFilteredActions(filtered);
    } else {
      setFilteredActions([]);
    }
  }, [category, campaignActions]);

  useEffect(() => {
    if (!template && elements.length === 0) {
      const defaultElements: Element[] = [
        {
          id: "heading-1",
          type: "heading",
          content: "Welcome to Our Special Offer!",
          style: {
            color: "#FFFFFF",
            fontSize: "24px",
            fontFamily: "Arial",
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "16px",
            position: "relative", // because of consistency of drag behaviour
          },
        },
        {
          id: "subheading-1",
          type: "text",
          content: "Get amazing deals today with our exclusive discount",
          style: {
            color: "#FFFFFF",
            fontSize: "16px",
            fontFamily: "Sans-serif",
            textAlign: "center",
            marginBottom: "24px",
            position: "relative",
          },
        },
        {
          id: "button-1",
          type: "button",
          content: "Claim Offer Now",
          style: {
            backgroundColor: "#FACC15",
            color: "#4C1D95",
            fontSize: "16px",
            fontFamily: "Arial",
            fontWeight: "600",
            padding: "12px 24px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            width: "100%",
            marginBottom: "16px",
            position: "relative",
          },
        },
        {
          id: "link-1",
          type: "link",
          content: "No thanks, maybe later",
          style: {
            color: "#FFFFFF",
            fontSize: "14px",
            fontFamily: "Sans-serif",
            textAlign: "center",
            cursor: "pointer",
            textDecoration: "underline",
            position: "relative",
          },
        },
      ];
      setElements(defaultElements);
      console.log("Default elements added:", defaultElements);
    }
  }, [template, elements.length]);

  useEffect(() => {
    if (template) {
      setTemplateName(template.templateName || "");
      setCategory(template.category || "");
      setSubCategory(template.subCategory || "");
      setDescription(template.description || "");
      setStatus(template.status || "draft");
      setMainColor(template.mainColor || "#6B21A8");
      setMainFont(template.mainFont || "Arial");
      setSecondaryFont(template.secondaryFont || "Sans-serif");
      setSelectedGoals(
        template?.goal?.length
          ? template.goal.map((val: string) => ({
              value: val,
              label: goals.find((g) => g.value === val)?.display || val,
            }))
          : []
      );
      setSelectedIndustries(
        template?.industry?.length
          ? template.industry.map((val: string) => ({
              value: val,
              label: industries.find((i) => i.value === val)?.display || val,
            }))
          : []
      );
      if (
        template.elements &&
        Array.isArray(template.elements) &&
        template.elements.length > 0
      ) {
        setElements(
          template.elements.map((el) => ({
            ...el,
            style: { ...el.style, position: "relative" },
          }))
        );
      } else {
        setElements([]);
      }
      if (template.previewImage) {
        setPreviewUrl(template.previewImage);
      }
      if (template.teaserImage) {
        setTeaserPreviewUrl(template.teaserImage);
      }
    }
  }, [template]);

  const moveElement = (id: string, direction: "up" | "down") => {
    setElements((prev) => {
      const index = prev.findIndex((el) => el.id === id);
      if (index === -1) return prev;
      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      const newElements = [...prev];
      const [movedItem] = newElements.splice(index, 1);
      newElements.splice(newIndex, 0, movedItem);
      return newElements;
    });
  };

  const selectedElement = elements.find((el) => el.id === selectedId);

  const updateElement = (id: string, updates: Partial<Element>) => {
    setElements(
      elements.map((el: any) => (el.id === id ? { ...el, ...updates } : el))
    );
  };

  const addElement = (
    type: "heading" | "text" | "image" | "input" | "button" | "link"
  ) => {
    const newId = `${type}-${Date.now()}`;
    let newElement: Element;
    switch (type) {
      case "heading":
        newElement = {
          id: newId,
          type: "heading",
          content: "New Heading",
          style: {
            color: "#FFFFFF",
            fontSize: "24px",
            fontFamily: mainFont,
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "16px",
            position: "relative",
          },
        };
        break;
      case "text":
        newElement = {
          id: newId,
          type: "text",
          content: "New text paragraph",
          style: {
            color: "#FFFFFF",
            fontSize: "16px",
            fontFamily: secondaryFont,
            textAlign: "center",
            marginBottom: "16px",
            position: "relative",
          },
        };
        break;
      case "image":
        newElement = {
          id: newId,
          type: "image",
          src: "https://via.placeholder.com/400x200",
          alt: "placeholder",
          style: {
            width: "100%",
            margin: "16px 0",
            borderRadius: "8px",
            position: "relative",
          },
        };
        break;
      case "input":
        newElement = {
          id: newId,
          type: "input",
          placeholder: "Enter your email...",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            position: "relative",
          },
        };
        break;
      case "button":
        newElement = {
          id: newId,
          type: "button",
          content: "Click Me",
          style: {
            backgroundColor: "#FACC15",
            color: "#4C1D95",
            fontSize: "16px",
            fontFamily: mainFont,
            fontWeight: "600",
            padding: "12px 24px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            width: "100%",
            marginBottom: "16px",
            position: "relative",
          },
        };
        break;
      case "link":
        newElement = {
          id: newId,
          type: "link",
          content: "Click here",
          style: {
            color: "#FFFFFF",
            fontSize: "14px",
            fontFamily: secondaryFont,
            textAlign: "center",
            cursor: "pointer",
            textDecoration: "underline",
            position: "relative",
          },
        };
        break;
      default:
        throw new Error(`Unsupported element type: ${type}`);
    }
    setElements([...elements, newElement]);
    setSelectedId(newId);
    console.log("Added new element:", newElement);
  };

  const removeElement = (id: string) => {
    setElements(elements.filter((el) => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleSave = async (saveStatus: string = "draft") => {
    if (saveStatus === "draft") {
      setPendingSaveStatus(saveStatus);
      setShowDraftConfirmation(true);
      return;
    }
    await performSave(saveStatus);
  };

  const performSave = async (saveStatus: string = "draft") => {
    try {
      if (!templateName.trim()) {
        toast.error("Template name is required");
        return;
      }
      if (selectedGoals.length === 0) {
        toast.error("Please select at least one goal");
        return;
      }
      if (selectedIndustries.length === 0) {
        toast.error("Please select at least one industry");
        return;
      }
      if (!category) {
        toast.error("Please select a category");
        return;
      }
      if (!subCategory) {
        toast.error("Please select a sub-category");
        return;
      }
      const formData = new FormData();
      formData.append("templateName", templateName);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("description", description);
      formData.append("status", saveStatus);
      formData.append("elements", JSON.stringify(elements));
      formData.append("mainColor", mainColor);
      formData.append("mainFont", mainFont);
      formData.append("secondaryFont", secondaryFont);
      if (selectedGoals.length > 0) {
        formData.append("goal", selectedGoals.map((g) => g.value).join(","));
      }
      if (selectedIndustries.length > 0) {
        formData.append(
          "industry",
          selectedIndustries.map((i) => i.value).join(",")
        );
      }
      if (selectedImage) {
        formData.append("templateImage", selectedImage);
      } else if (previewUrl) {
        formData.append("previewImage", previewUrl);
      }
      if (selectedTeaserImage) {
        formData.append("teaserImage", selectedTeaserImage);
      } else if (teaserPreviewUrl) {
        formData.append("teaserImage", teaserPreviewUrl);
      }
      let response;
      if (id) {
        response = await fetch(`templates/edit-template/${id}`, {
          method: "PUT",
          body: formData,
        });
      } else {
        response = await fetch("templates/add-template", {
          method: "POST",
          body: formData,
        });
      }
      const responseData = await response.json();
      if (responseData?.success) {
        toast.success(
          `Template ${
            saveStatus === "draft" ? "saved as draft" : "published"
          } successfully`
        );
        if (onSave) {
          onSave(responseData.data);
        }
        if (!id) {
          navigate(`/template-details/${responseData.data._id}`);
        }
      }
    } catch (error) {
      toast.error("Failed to save template");
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTeaserImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedTeaserImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setTeaserPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleElementClick = useCallback(
    (id: string, event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      setSelectedId(id);
      console.log("Element clicked:", id);
    },
    []
  );

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{ display: "flex", height: "100vh", bgcolor: "background.default" }}
      >
        {/* Main Content Area */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Top Toolbar */}
          <Paper
            elevation={1}
            sx={{ p: 2, borderBottom: 1, borderColor: "grey.200" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h6">Template Builder</Typography>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant={viewMode === "desktop" ? "contained" : "outlined"}
                    color={viewMode === "desktop" ? "primary" : "inherit"}
                    onClick={() => setViewMode("desktop")}
                    startIcon={<DesktopMacIcon />}
                    sx={{ borderRadius: "8px", textTransform: "none" }}
                  >
                    Desktop
                  </Button>
                  <Button
                    variant={viewMode === "mobile" ? "contained" : "outlined"}
                    color={viewMode === "mobile" ? "primary" : "inherit"}
                    onClick={() => setViewMode("mobile")}
                    startIcon={<SmartphoneIcon />}
                    sx={{ borderRadius: "8px", textTransform: "none" }}
                  >
                    Mobile
                  </Button>
                </Box>
              </Box>
            </Box>
          </Paper>

          <Box sx={{ flex: 1, display: "flex", height: "calc(100vh - 64px)" }}>
            {/* Left Sidebar */}
            {leftOpen && !centerMaximized && (
              <Paper
                elevation={1}
                sx={{
                  width: 320,
                  p: 2,
                  borderRight: 1,
                  borderColor: "grey.200",
                  overflowY: "auto",
                  position: "relative",
                }}
              >
                <IconButton
                  onClick={() => setLeftOpen(false)}
                  sx={{ position: "absolute", top: 8, right: 8 }}
                >
                  <ChevronLeftIcon />
                </IconButton>
                <Stack spacing={4}>
                  {/* Template Settings */}
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Template Settings
                    </Typography>
                    <Stack spacing={2}>
                      <TextField
                        label="Template Name"
                        value={templateName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setTemplateName(e.target.value)
                        }
                        fullWidth
                        size="small"
                        placeholder="Enter template name"
                      />
                      <FormControl fullWidth size="small">
                        <InputLabel>Category</InputLabel>
                        <MUISelect
                          value={category}
                          onChange={(e) => {
                            setCategory(e.target.value);
                            setSubCategory("");
                          }}
                          label="Category"
                        >
                          <MenuItem value="">Select Category</MenuItem>
                          {campaignType.map((cat) => (
                            <MenuItem key={cat.value} value={cat.value}>
                              {cat.label}
                            </MenuItem>
                          ))}
                        </MUISelect>
                      </FormControl>
                      <FormControl fullWidth size="small" disabled={!category}>
                        <InputLabel>Sub Category</InputLabel>
                        <MUISelect
                          value={subCategory}
                          onChange={(e) => setSubCategory(e.target.value)}
                          label="Sub Category"
                        >
                          <MenuItem value="">
                            {category
                              ? "Select Sub Category"
                              : "Please select a category first"}
                          </MenuItem>
                          {filteredActions.map((subcategory) => (
                            <MenuItem
                              key={subcategory.value}
                              value={subcategory.value}
                            >
                              {subcategory.label}
                            </MenuItem>
                          ))}
                        </MUISelect>
                      </FormControl>
                      <FormControl fullWidth>
                        <Select
                          isMulti
                          options={goals.map((g) => ({
                            value: g.value,
                            label: g.display,
                          }))}
                          value={selectedGoals}
                          onChange={(selected: any) =>
                            setSelectedGoals(selected || [])
                          }
                          styles={customSelectStyles}
                          placeholder="Select Goals"
                        />
                      </FormControl>
                      <FormControl fullWidth>
                        <Select
                          isMulti
                          options={industries.map((ind) => ({
                            value: ind.value,
                            label: ind.display,
                          }))}
                          value={selectedIndustries}
                          onChange={(selected: any) =>
                            setSelectedIndustries(selected || [])
                          }
                          styles={customSelectStyles}
                          placeholder="Select Industries"
                        />
                      </FormControl>
                      <TextField
                        label="Description"
                        value={description}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setDescription(e.target.value)
                        }
                        fullWidth
                        multiline
                        rows={3}
                        size="small"
                        placeholder="Template description"
                      />
                      <Box>
                        <Typography variant="body1" gutterBottom>
                          Preview Image
                        </Typography>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ width: "100%", padding: "8px 0" }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="body1" gutterBottom>
                          Teaser Image
                        </Typography>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleTeaserImageUpload}
                          style={{ width: "100%", padding: "8px 0" }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          Optional: A smaller image for thumbnails and previews
                        </Typography>
                      </Box>
                      {(previewUrl || teaserPreviewUrl) && (
                        <Stack spacing={2}>
                          {previewUrl && (
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                gutterBottom
                              >
                                Preview Image
                              </Typography>
                              <Box
                                sx={{
                                  height: 96,
                                  bgcolor: "grey.100",
                                  borderRadius: 1,
                                  overflow: "hidden",
                                }}
                              >
                                <img
                                  src={previewUrl}
                                  alt="Preview"
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                  }}
                                />
                              </Box>
                            </Box>
                          )}
                          {teaserPreviewUrl && (
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                gutterBottom
                              >
                                Teaser Image
                              </Typography>
                              <Box
                                sx={{
                                  height: 64,
                                  bgcolor: "grey.100",
                                  borderRadius: 1,
                                  overflow: "hidden",
                                }}
                              >
                                <img
                                  src={teaserPreviewUrl}
                                  alt="Teaser"
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                  }}
                                />
                              </Box>
                            </Box>
                          )}
                        </Stack>
                      )}
                    </Stack>
                  </Box>

                  {/* Theme Section */}
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Theme
                    </Typography>
                    <Stack spacing={2}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Typography variant="body1">Main Color</Typography>
                        <input
                          type="color"
                          value={mainColor}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setMainColor(e.target.value)
                          }
                          style={{
                            width: 48,
                            height: 48,
                            padding: 0,
                            borderRadius: "8px",
                            cursor: "pointer",
                          }}
                        />
                        <Typography variant="body2">{mainColor}</Typography>
                      </Box>
                      <FormControl fullWidth size="small">
                        <InputLabel>Main Font</InputLabel>
                        <MUISelect
                          value={mainFont}
                          onChange={(e) => setMainFont(e.target.value)}
                          label="Main Font"
                        >
                          {fontFamilyOptions.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </MUISelect>
                      </FormControl>
                      <FormControl fullWidth size="small">
                        <InputLabel>Secondary Font</InputLabel>
                        <MUISelect
                          value={secondaryFont}
                          onChange={(e) => setSecondaryFont(e.target.value)}
                          label="Secondary Font"
                        >
                          {fontFamilyOptions.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </MUISelect>
                      </FormControl>
                    </Stack>
                  </Box>

                  {/* Add Elements */}
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Add Elements
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<TitleIcon />}
                          onClick={() => addElement("heading")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Heading
                        </Button>
                      </Grid>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<TextFieldsIcon />}
                          onClick={() => addElement("text")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Text
                        </Button>
                      </Grid>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<ImageIcon />}
                          onClick={() => addElement("image")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Image
                        </Button>
                      </Grid>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<InputIcon />}
                          onClick={() => addElement("input")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Input
                        </Button>
                      </Grid>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<InputIcon />}
                          onClick={() => addElement("button")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Button
                        </Button>
                      </Grid>
                      <Grid item xs={6} component="div">
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<LinkIcon />}
                          onClick={() => addElement("link")}
                          sx={{
                            textTransform: "none",
                            bgcolor: "grey.100",
                            "&:hover": { bgcolor: "grey.200" },
                          }}
                        >
                          Link
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Actions */}
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Actions
                    </Typography>
                    <Stack spacing={1}>
                      <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        startIcon={<SaveIcon />}
                        onClick={() => handleSave("draft")}
                        sx={{ textTransform: "none" }}
                      >
                        Save as Draft
                      </Button>
                      <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        startIcon={<SaveIcon />}
                        onClick={() => handleSave("published")}
                        sx={{ textTransform: "none" }}
                      >
                        Publish Template
                      </Button>
                    </Stack>
                  </Box>
                </Stack>
              </Paper>
            )}
            {!leftOpen && !centerMaximized && (
              <IconButton
                onClick={() => setLeftOpen(true)}
                sx={{
                  width: 20,
                  bgcolor: "grey.100",
                  "&:hover": { bgcolor: "grey.300" },
                }}
              >
                <ChevronRightIcon />
              </IconButton>
            )}

            {/* Preview Panel */}
            <Box
              sx={{
                flex: 1,
                bgcolor: "grey.200",
                p: 2,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start",
                overflow: "auto",
              }}
              ref={canvasRef}
            >
              <Paper
                elevation={3}
                sx={{
                  width: viewMode === "desktop" ? "100%" : 256,
                  maxWidth: 896,
                  p: 3,
                  bgcolor: "background.paper",
                  minHeight: 200,
                  position: "relative",
                }}
              >
                {/* --Shivam Code-- */}
                <Box sx={{ bgcolor: mainColor, p: 3, borderRadius: 1 }}>
                  {elements.map((element) => (
                    <Box
                      key={element.id}
                      className="draggable dropzone"
                      data-id={element.id}
                      sx={{
                        mb: 1.5,
                        border:
                          selectedId === element.id ? "2px solid" : "none",
                        borderColor: "primary.main",
                        borderRadius: 1,
                        position: "relative",
                        cursor: "move",
                        transition: "all 0.2s ease-out",
                        "&:hover": {
                          backgroundColor: "rgba(0,0,0,0.05)",
                        },
                      }}
                      onClick={(e) => handleElementClick(element.id, e)}
                    >
                      {element.type === "heading" && (
                        <Typography variant="h5" sx={{ ...element.style }}>
                          {element.content}
                        </Typography>
                      )}
                      {element.type === "text" && (
                        <Typography sx={{ ...element.style }}>
                          {element.content}
                        </Typography>
                      )}
                      {element.type === "image" && (
                        <Box sx={{ ...element.style, overflow: "hidden" }}>
                          <img
                            src={element.src}
                            alt={element.alt}
                            style={{ width: "100%", height: "auto" }}
                          />
                        </Box>
                      )}
                      {element.type === "input" && (
                        <TextField
                          placeholder={element.placeholder}
                          sx={{
                            ...element.style,
                            "& .MuiInputBase-root": {
                              bgcolor: "background.paper",
                            },
                          }}
                          fullWidth
                          InputProps={{ readOnly: true }}
                        />
                      )}
                      {element.type === "button" && (
                        <Button
                          sx={{ ...element.style, textTransform: "none" }}
                        >
                          {element.content}
                        </Button>
                      )}
                      {element.type === "link" && (
                        <Typography
                          component="a"
                          href="#"
                          sx={{ ...element.style, cursor: "pointer" }}
                          onClick={(e: React.MouseEvent<HTMLAnchorElement>) =>
                            e.preventDefault()
                          }
                        >
                          {element.content}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
                <Box sx={{ bgcolor: "grey.800", p: 0.5, textAlign: "center" }}>
                  <Typography variant="caption" color="grey.400">
                    Powered by @ Technians
                  </Typography>
                </Box>
              </Paper>
            </Box>

            {/* Right Sidebar */}
            {rightOpen && !centerMaximized && (
              <Paper
                elevation={1}
                sx={{
                  width: 320,
                  p: 2,
                  borderLeft: 1,
                  borderColor: "grey.200",
                  overflowY: "auto",
                  position: "relative",
                }}
              >
                <IconButton
                  onClick={() => setRightOpen(false)}
                  sx={{ position: "absolute", top: 8, left: 8 }}
                >
                  <ChevronRightIcon />
                </IconButton>
                <Typography variant="h6" gutterBottom>
                  Element Properties
                </Typography>
                {selectedElement ? (
                  <Stack spacing={2}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{ textTransform: "capitalize" }}
                      >
                        {selectedElement.type} Element
                      </Typography>
                      <Box sx={{ display: "flex", gap: 0.5 }}>
                        <IconButton
                          onClick={() => moveElement(selectedId!, "up")}
                          title="Move Up"
                        >
                          <ArrowUpward fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => moveElement(selectedId!, "down")}
                          title="Move Down"
                        >
                          <ArrowDownward fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => removeElement(selectedId!)}
                          title="Delete"
                          color="error"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                    {(selectedElement.type === "heading" ||
                      selectedElement.type === "text" ||
                      selectedElement.type === "button" ||
                      selectedElement.type === "link") && (
                      <TextField
                        label="Content"
                        value={
                          "content" in selectedElement
                            ? selectedElement.content
                            : ""
                        }
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          updateElement(selectedId!, {
                            content: e.target.value,
                          } as Partial<Element>)
                        }
                        fullWidth
                        size="small"
                      />
                    )}
                    {selectedElement.type === "input" && (
                      <TextField
                        label="Placeholder"
                        value={
                          "placeholder" in selectedElement
                            ? selectedElement.placeholder
                            : ""
                        }
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          updateElement(selectedId!, {
                            placeholder: e.target.value,
                          } as Partial<Element>)
                        }
                        fullWidth
                        size="small"
                      />
                    )}
                    {selectedElement.type === "image" && (
                      <>
                        <TextField
                          label="Image URL"
                          value={
                            "src" in selectedElement ? selectedElement.src : ""
                          }
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateElement(selectedId!, {
                              src: e.target.value,
                            } as Partial<Element>)
                          }
                          fullWidth
                          size="small"
                        />
                        <TextField
                          label="Alt Text"
                          value={
                            "alt" in selectedElement ? selectedElement.alt : ""
                          }
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateElement(selectedId!, {
                              alt: e.target.value,
                            } as Partial<Element>)
                          }
                          fullWidth
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </>
                    )}
                    <Box>
                      <Typography variant="body1" gutterBottom>
                        Text Color
                      </Typography>
                      <input
                        type="color"
                        value={selectedElement.style.color || "#000000"}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          updateElement(selectedId!, {
                            style: {
                              ...selectedElement.style,
                              color: e.target.value,
                            },
                          } as Partial<Element>)
                        }
                        style={{
                          width: "100%",
                          height: 40,
                          borderRadius: "8px",
                          padding: 4,
                        }}
                      />
                    </Box>
                    <FormControl fullWidth size="small">
                      <InputLabel>Font Size</InputLabel>
                      <MUISelect
                        value={selectedElement.style.fontSize || "16px"}
                        onChange={(e) =>
                          updateElement(selectedId!, {
                            style: {
                              ...selectedElement.style,
                              fontSize: e.target.value,
                            },
                          } as Partial<Element>)
                        }
                        label="Font Size"
                      >
                        {fontSizeOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </MUISelect>
                    </FormControl>
                    <FormControl fullWidth size="small">
                      <InputLabel>Font Family</InputLabel>
                      <MUISelect
                        value={selectedElement.style.fontFamily || "Arial"}
                        onChange={(e) =>
                          updateElement(selectedId!, {
                            style: {
                              ...selectedElement.style,
                              fontFamily: e.target.value,
                            },
                          } as Partial<Element>)
                        }
                        label="Font Family"
                      >
                        {fontFamilyOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </MUISelect>
                    </FormControl>
                    <FormControl fullWidth size="small">
                      <InputLabel>Font Weight</InputLabel>
                      <MUISelect
                        value={selectedElement.style.fontWeight || "normal"}
                        onChange={(e) =>
                          updateElement(selectedId!, {
                            style: {
                              ...selectedElement.style,
                              fontWeight: e.target.value,
                            },
                          } as Partial<Element>)
                        }
                        label="Font Weight"
                      >
                        {fontWeightOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </MUISelect>
                    </FormControl>
                    {(selectedElement.type === "button" ||
                      selectedElement.type === "input") && (
                      <Box>
                        <Typography variant="body1" gutterBottom>
                          Background Color
                        </Typography>
                        <input
                          type="color"
                          value={
                            selectedElement.style.backgroundColor || "#ffffff"
                          }
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                backgroundColor: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                          style={{
                            width: "100%",
                            height: 40,
                            borderRadius: "8px",
                            padding: 4,
                          }}
                        />
                      </Box>
                    )}
                    <FormControl fullWidth size="small">
                      <InputLabel>Text Align</InputLabel>
                      <MUISelect
                        value={selectedElement.style.textAlign || "left"}
                        onChange={(e) =>
                          updateElement(selectedId!, {
                            style: {
                              ...selectedElement.style,
                              textAlign: e.target.value,
                            },
                          } as Partial<Element>)
                        }
                        label="Text Align"
                      >
                        <MenuItem value="left">Left</MenuItem>
                        <MenuItem value="center">Center</MenuItem>
                        <MenuItem value="right">Right</MenuItem>
                      </MUISelect>
                    </FormControl>
                  </Stack>
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontStyle: "italic" }}
                  >
                    Click on any element in the preview to edit its properties
                  </Typography>
                )}
              </Paper>
            )}
            {!rightOpen && !centerMaximized && (
              <IconButton
                onClick={() => setRightOpen(true)}
                sx={{
                  width: 20,
                  bgcolor: "grey.100",
                  "&:hover": { bgcolor: "grey.300" },
                }}
              >
                <ChevronLeftIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default FreehandCanvas;
