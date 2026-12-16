import { useState } from "react";
import { useAuth } from "@clerk/react";

/*
 * Clears previous errors, authenticates the submission, and stores any Error message.
 * Keeps submission handling reusable across forms.
 *
 * @param submitAction The async function that receives the Clerk session token.
 * @returns handleSubmit, which reports success or failure, and formMessages.
 */
function useFormSubmit(submitAction: (token: string) => Promise<void>) {
    const [formMessages, setFormMessages] = useState<string[]>([]);
    const { getToken } = useAuth();

    const handleSubmit = async () => {
        setFormMessages([]);

        try {
            const token = await getToken();
            if (!token) {
                throw new Error("You must be logged in.");
            }

            await submitAction(token);
            return true;
        } catch (error) {
            if (error instanceof Error) {
                setFormMessages([error.message]);
            }

            return false;
        }
    };

    return { handleSubmit, formMessages };
}

export default useFormSubmit;
