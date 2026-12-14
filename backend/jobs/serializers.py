
from rest_framework import serializers
from django.contrib.auth.models import User


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user


class ResumeSerializer(serializers.Serializer):

    resume = serializers.FileField()

    def validate_resume(self, value):

        if not value.name.lower().endswith('.pdf'):
            raise serializers.ValidationError(
                'Only PDF files are allowed.'
            )

        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                'File size must be below 5 MB.'
            )

        if value.content_type != 'application/pdf':
            raise serializers.ValidationError(
                'Invalid PDF file.'
            )

        return value
