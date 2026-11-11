import { Form, Head } from '@inertiajs/react';
import { Store } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    return (
        <>
            <Head title="Shop Owner Registration" />
            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            {/* Merchant Personal Info */}
                            <div className="grid gap-2">
                                <Label htmlFor="name">Your Name</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="name"
                                    name="name"
                                    placeholder="e.g. John Doe"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={2}
                                    autoComplete="email"
                                    name="email"
                                    placeholder="merchant@example.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            {/* Shop Information */}
                            <div className="space-y-3 rounded-lg border bg-muted/30 p-3.5">
                                <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                                    <Store className="h-4 w-4" /> Shop
                                    Storefront Information
                                </div>

                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="shop_name"
                                        className="text-xs"
                                    >
                                        Shop Name *
                                    </Label>
                                    <Input
                                        id="shop_name"
                                        type="text"
                                        required
                                        tabIndex={3}
                                        name="shop_name"
                                        placeholder="e.g. Apex Gadgets"
                                        className="bg-background"
                                    />
                                    <InputError message={errors.shop_name} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="shop_description"
                                        className="text-xs text-muted-foreground"
                                    >
                                        Shop Tagline (Optional)
                                    </Label>
                                    <Input
                                        id="shop_description"
                                        type="text"
                                        tabIndex={4}
                                        name="shop_description"
                                        placeholder="e.g. Premium gadgets & accessories"
                                        className="bg-background"
                                    />
                                    <InputError
                                        message={errors.shop_description}
                                    />
                                </div>
                            </div>

                            {/* Credentials */}
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <PasswordInput
                                    id="password"
                                    required
                                    tabIndex={5}
                                    autoComplete="new-password"
                                    name="password"
                                    placeholder="Password"
                                    passwordrules={passwordRules}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Confirm Password
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    required
                                    tabIndex={6}
                                    autoComplete="new-password"
                                    name="password_confirmation"
                                    placeholder="Confirm password"
                                    passwordrules={passwordRules}
                                />
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 w-full"
                                tabIndex={7}
                                data-test="register-user-button"
                            >
                                {processing && <Spinner />}
                                Register & Launch Shop
                            </Button>
                        </div>

                        <div className="text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <TextLink href={login()} tabIndex={8}>
                                Log in
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Open Your Shop Storefront',
    description:
        'Register as a Shop Owner to manage products and access the shared catalog.',
};
