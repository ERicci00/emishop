
import { createContext, useContext, useEffect, useState } from "react";

const CarritoContext = createContext(null);

const obtenerCarritoGuardado = () => {
try {
    const carritoGuardado = localStorage.getItem("emishop-carrito");

    if (!carritoGuardado) return [];

    const carrito = JSON.parse(carritoGuardado);

    return Array.isArray(carrito) ? carrito : [];
} catch (error) {
    console.error("Error al recuperar el carrito:", error);
    return [];
}
};

export function CarritoProvider({ children }) {
const [items, setItems] = useState(obtenerCarritoGuardado);

  // Guardar automáticamente el carrito cada vez que cambia
useEffect(() => {
    try {
    localStorage.setItem("emishop-carrito", JSON.stringify(items));
    } catch (error) {
    console.error("Error al guardar el carrito:", error);
    }
}, [items]);

  // Agregar un producto o aumentar su cantidad
const addToCart = (producto) => {
    setItems((actuales) => {
    const existente = actuales.find(
        (item) => item.id === producto.id
    );

    const stock = Number(producto.stock ?? 0);

    if (stock <= 0) return actuales;

    if (existente) {
        if (existente.cantidad >= stock) return actuales;

        return actuales.map((item) =>
        item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
    }

    return [...actuales, { ...producto, cantidad: 1 }];
    });
};

  // Eliminar un producto completo
const removeFromCart = (productoId) => {
    setItems((actuales) =>
    actuales.filter((item) => item.id !== productoId)
    );
};

  // Vaciar el carrito
const clearCart = () => {
    setItems([]);
};

  // Modificar la cantidad de un producto
const updateQuantity = (productoId, nuevaCantidad) => {
    setItems((actuales) =>
    actuales.flatMap((item) => {
        if (item.id !== productoId) return [item];

        const stock = Number(item.stock ?? 0);
        const cantidad = Math.min(
        Math.max(0, Number(nuevaCantidad) || 0),
        stock
        );

        return cantidad === 0
        ? []
        : [{ ...item, cantidad }];
    })
    );
};

const totalItems = items.reduce(
    (total, item) => total + item.cantidad,
    0
);

const totalPrice = items.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
);

return (
    <CarritoContext.Provider
    value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        updateQuantity,
        totalItems,
        totalPrice,
    }}
    >
    {children}
    </CarritoContext.Provider>
);
}

export function useCarrito() {
const context = useContext(CarritoContext);

if (!context) {
    throw new Error(
    "useCarrito debe utilizarse dentro de CarritoProvider"
    );
}

return context;
}
