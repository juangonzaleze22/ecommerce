// Utilidad para convertir un objeto plano a FormData
export function objectToFormData(obj: Record<string, any>): FormData {
  const formData = new FormData();
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      // Si es un array, agregar cada elemento con el mismo key
      if (Array.isArray(value)) {
        value.forEach((item: any) => {
          formData.append(key, item);
        });
      } else {
        formData.append(key, value);
      }
    }
  });
  return formData;
} 