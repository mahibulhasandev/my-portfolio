from django.contrib import admin

from .models import Project, ProjectImage, ProjectTechnology


class ProjectTechnologyInline(admin.TabularInline):
    model = ProjectTechnology
    extra = 1


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 0


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "status", "is_featured", "role", "display_order")
    list_filter = ("status", "is_featured")
    search_fields = ("title", "summary", "description")
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ("status", "is_featured", "display_order")
    inlines = [ProjectTechnologyInline, ProjectImageInline]
