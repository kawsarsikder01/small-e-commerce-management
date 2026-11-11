import { Head, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in - MiniMarket" />

            <PasskeyVerify />

            <div className="flex flex-col gap-5">
                {status && (
                    <div className="rounded-md border border-green-500/20 bg-green-500/10 p-3 text-center text-xs font-medium text-green-600 dark:text-green-400">
                        {status}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="email" className="text-sm font-medium">
                            Email address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            autoFocus
                            autoComplete="email"
                            placeholder="name@example.com"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="password"
                                className="text-sm font-medium"
                            >
                                Password
                            </Label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="text-xs text-muted-foreground hover:text-foreground"
                                >
                                    Forgot password?
                                </TextLink>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            name="password"
                            value={data.password}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            required
                            autoComplete="current-password"
                            placeholder="Password"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-2 pt-1">
                        <Checkbox
                            id="remember"
                            checked={data.remember}
                            onCheckedChange={(checked) =>
                                setData('remember', Boolean(checked))
                            }
                        />
                        <Label
                            htmlFor="remember"
                            className="cursor-pointer text-xs text-muted-foreground"
                        >
                            Remember this device
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-2 w-full font-medium"
                        disabled={processing}
                    >
                        {processing && <Spinner />}
                        Log in
                    </Button>
                </form>

                <div className="border-t pt-3 text-center text-xs text-muted-foreground">
                    Want to open your own shop?{' '}
                    <TextLink
                        href={register()}
                        className="font-semibold text-primary underline"
                    >
                        Register as Shop Owner
                    </TextLink>
                </div>
            </div>
        </>
    );
}

Login.layout = {
    title: 'Welcome to MiniMarket',
    description: 'Enter your email and password to access your dashboard',
};
