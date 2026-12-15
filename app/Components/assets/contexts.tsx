//darkmode context
"use client"
import { Dispatch, SetStateAction , createContext, useContext , useState , ReactNode } from "react"


interface Mode {
    mode: string
    setMode: Dispatch <SetStateAction<string>>
}

//create context

const themeContext = createContext<Mode | null>(null)

export const useThemeContext = () => {
    const context = useContext(themeContext)

    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context
}

//ThemeProvider
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [mode, setMode] = useState<string>("light");
    return (
        <themeContext.Provider value={{ mode, setMode }}>
            {children}
        </themeContext.Provider>
    );
};


// register form


interface Form {
    form: string
    setForm: Dispatch <SetStateAction<string>>
}

//create context

const formContext = createContext<Form | null>(null)

export const useFormContext = () => {
    const context = useContext(formContext)

    if (!context) {
        throw new Error('useform must be used within a formProvider');
    }
    return context
}

//ThemeProvider
export const FormProvider = ({ children }: { children: ReactNode }) => {
    const [form, setForm] = useState<string>("create account");
    return (
        <formContext.Provider value={{ form, setForm }}>
            {children}
        </formContext.Provider>
    );
};

//open comments 




interface selectedComment {
    selectedComment: string,
    setSelectedComment: Dispatch <SetStateAction<string>>
}


const SelectedCommentContext = createContext<selectedComment | null>(null)

export const useSelectedCommentContext = () => {
    const context = useContext(SelectedCommentContext)

    if (!context) {
        throw new Error('useTheme must be used within a commentsProvider');
    }
    return context
}

export const SelectedCommentsProvider = ({ children }: { children: ReactNode }) => {
    const [selectedComment, setSelectedComment] = useState<string>("");
    return (
        <SelectedCommentContext.Provider value={{ selectedComment, setSelectedComment }}>
            {children}
        </SelectedCommentContext.Provider>
    );
};

//opencheckout




interface checkout {
    openCheckout: boolean,
    setOpenCheckout: Dispatch <SetStateAction<boolean>>
}


const OpenCheckoutContext = createContext<checkout | null>(null)

export const useOpenCheckoutContext = () => {
    const context = useContext(OpenCheckoutContext)

    if (!context) {
        throw new Error('useTheme must be used within a checkoutProvider');
    }
    return context
}

export const OpenCheckoutProvider = ({ children }: { children: ReactNode }) => {
    const [openCheckout, setOpenCheckout] = useState<boolean>(false);
    return (
        <OpenCheckoutContext.Provider value={{ openCheckout, setOpenCheckout }}>
            {children}
        </OpenCheckoutContext.Provider>
    );
};

//open update doctor profile 

interface updateProfile {
    openUpdateProfile: boolean,
    setOpenUpdateProfile: Dispatch <SetStateAction<boolean>>
}


const OpenUpdateProfileContext = createContext<updateProfile | null>(null)

export const useUpdateProfileContext = () => {
    const context = useContext(OpenUpdateProfileContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenUpdateProfileProvider = ({ children }: { children: ReactNode }) => {
    const [openUpdateProfile, setOpenUpdateProfile] = useState<boolean>(false);
    return (
        <OpenUpdateProfileContext.Provider value={{ openUpdateProfile, setOpenUpdateProfile }}>
            {children}
        </OpenUpdateProfileContext.Provider>
    );
};

// open update visitor profile

interface updateVisitorProfile {
    openVisitorProfile: boolean,
    setOpenVisitorProfile: Dispatch <SetStateAction<boolean>>
}


const UpdateVisitorProfileContext = createContext<updateVisitorProfile | null>(null)

export const UseUpdateVisitorProfileContext = () => {
    const context = useContext(UpdateVisitorProfileContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenUpdateVisitorProfileProvider = ({ children }: { children: ReactNode }) => {
    const [openVisitorProfile, setOpenVisitorProfile] = useState<boolean>(false);
    return (
        <UpdateVisitorProfileContext.Provider value={{ openVisitorProfile, setOpenVisitorProfile }}>
            {children}
        </UpdateVisitorProfileContext.Provider>
    );
};

//open search doctors

interface OpenSearchDoctors {
    openSearchDoctors: boolean,
    setOpenSearchDoctors: Dispatch <SetStateAction<boolean>>
}


const OpenSearchDoctorsContext = createContext<OpenSearchDoctors | null>(null)

export const useOpenSearchDoctorsContext = () => {
    const context = useContext(OpenSearchDoctorsContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenSearchDoctorsProvider = ({ children }: { children: ReactNode }) => {
    const [openSearchDoctors, setOpenSearchDoctors] = useState<boolean>(false);
    return (
        <OpenSearchDoctorsContext.Provider value={{ openSearchDoctors, setOpenSearchDoctors }}>
            {children}
        </OpenSearchDoctorsContext.Provider>
    );
};

//open gallery

interface OpenGallery {
    openGallery: boolean,
    setOpenGallery: Dispatch <SetStateAction<boolean>>
}


const OpenGalleryContext = createContext<OpenGallery | null>(null)

export const useOpenGalleryContext = () => {
    const context = useContext(OpenGalleryContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenGalleryProvider = ({ children }: { children: ReactNode }) => {
    const [openGallery, setOpenGallery] = useState<boolean>(false);
    return (
        <OpenGalleryContext.Provider value={{ openGallery, setOpenGallery }}>
            {children}
        </OpenGalleryContext.Provider>
    );
};

//open preview images

interface selectedPost {
    selectedPost: string,
    setSelectedPost: Dispatch <SetStateAction<string>>
}


const SelectedPostContext = createContext<selectedPost | null>(null)

export const useSelectedPostContext = () => {
    const context = useContext(SelectedPostContext)

    if (!context) {
        throw new Error('useTheme must be used within a commentsProvider');
    }
    return context
}

export const SelectedPostProvider = ({ children }: { children: ReactNode }) => {
    const [selectedPost, setSelectedPost] = useState<string>("");
    return (
        <SelectedPostContext.Provider value={{ selectedPost, setSelectedPost }}>
            {children}
        </SelectedPostContext.Provider>
    );
};

// open add clinic

interface OpenAddClinic {
    OpenAddClinic: boolean,
    setOpenAddClinic: Dispatch <SetStateAction<boolean>>
}


const OpenAddClinicContext = createContext<OpenAddClinic | null>(null)

export const useOpenAddClinicContext = () => {
    const context = useContext(OpenAddClinicContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenAddClinicProvider = ({ children }: { children: ReactNode }) => {
    const [OpenAddClinic, setOpenAddClinic] = useState<boolean>(false);
    return (
        <OpenAddClinicContext.Provider value={{ OpenAddClinic, setOpenAddClinic }}>
            {children}
        </OpenAddClinicContext.Provider>
    );
};

//open overlay


interface OpenOverlay {
    OpenOverlay: boolean,
    setOpenOverlay: Dispatch <SetStateAction<boolean>>
}


const OpenOverlayContext = createContext<OpenOverlay | null>(null)

export const useOpenOverlayContext = () => {
    const context = useContext(OpenOverlayContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenOverlayProvider = ({ children }: { children: ReactNode }) => {
    const [OpenOverlay, setOpenOverlay] = useState<boolean>(false);
    return (
        <OpenOverlayContext.Provider value={{ OpenOverlay, setOpenOverlay }}>
            {children}
        </OpenOverlayContext.Provider>
    );
};


// open booking

interface OpenBooking {
    OpenBooking: boolean,
    setOpenBooking: Dispatch <SetStateAction<boolean>>
}


const OpenBookingContext = createContext<OpenBooking | null>(null)

export const useOpenBookingContext = () => {
    const context = useContext(OpenBookingContext)

    if (!context) {
        throw new Error('useTheme must be used within a updatesProvider');
    }
    return context
}

export const OpenBookingProvider = ({ children }: { children: ReactNode }) => {
    const [OpenBooking, setOpenBooking] = useState<boolean>(false);
    return (
        <OpenBookingContext.Provider value={{ OpenBooking, setOpenBooking }}>
            {children}
        </OpenBookingContext.Provider>
    );
};
